/*
 * GIAST CodeLab Scratch editor host.
 * Copyright (C) 2026 GIAST. Licensed under AGPL-3.0-only (see /LICENSE).
 *
 * Mounts the official Scratch GUI (@scratch/scratch-gui standalone build) inside this
 * page and exposes a small postMessage bridge so the Giast lesson page (the parent
 * window, same origin) can load, export, run and stop projects. No project data is
 * ever sent to a server: saveProject() always rejects.
 */
(function () {
  'use strict';
  var GUI = window.GUI;
  var cfg = window.GIAST_SCRATCH_CONFIG || {};
  var loadingEl = document.getElementById('giast-scratch-loading');
  var rootEl = document.getElementById('giast-scratch-root');
  var vm = null;
  var suppressChangesUntil = 0;
  var ready = false;

  function post(msg, transfer) {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(Object.assign({ source: 'giast-scratch' }, msg), window.location.origin, transfer || []);
    }
  }
  function showError(text) {
    loadingEl.textContent = text;
    loadingEl.className = 'error';
    post({ type: 'error', message: text });
  }
  if (!GUI || !GUI.createStandaloneRoot) {
    showError('The Scratch editor files could not be loaded. Please reload the page.');
    return;
  }

  function GiastStorage() {
    var storage = new GUI.ScratchStorage();
    this.scratchStorage = storage;
    this.translator = undefined;
    this.cacheDefaultProject();
    var host = (cfg.libraryAssetHost || '').replace(/\/$/, '');
    if (host) {
      storage.addWebStore(
        [storage.AssetType.ImageVector, storage.AssetType.ImageBitmap, storage.AssetType.Sound],
        function (asset) { return host + '/internalapi/asset/' + asset.assetId + '.' + asset.dataFormat + '/get/'; }
      );
    }
  }
  GiastStorage.prototype.cacheDefaultProject = function () {
    var storage = this.scratchStorage;
    GUI.buildDefaultProject(this.translator).forEach(function (asset) {
      storage.builtinHelper._store(storage.AssetType[asset.assetType], storage.DataFormat[asset.dataFormat], asset.data, asset.id);
    });
  };
  GiastStorage.prototype.setTranslatorFunction = function (t) { this.translator = t; this.cacheDefaultProject(); };
  GiastStorage.prototype.setProjectHost = function () {};
  GiastStorage.prototype.setProjectToken = function () {};
  GiastStorage.prototype.setProjectMetadata = function () {};
  GiastStorage.prototype.setAssetHost = function () {};
  GiastStorage.prototype.setBackpackHost = function () {};
  GiastStorage.prototype.getLibraryAssetUrl = function (assetId, dataFormat) {
    var host = (cfg.libraryAssetHost || '').replace(/\/$/, '');
    return host ? host + '/internalapi/asset/' + assetId + '.' + dataFormat + '/get/' : '';
  };
  GiastStorage.prototype.saveProject = function () {
    return Promise.reject(new Error('GIAST CodeLab never uploads projects. Use Download (.sb3) instead.'));
  };

  var storage = new GiastStorage();
  var config = { storage: storage, onAnalyticsEvent: function () { /* no analytics */ } };
  var state = new GUI.EditorState({ locale: cfg.locale || 'en' }, function () { return config; });
  GUI.setAppElement(rootEl);
  var gui = GUI.createStandaloneRoot(state, rootEl);

  function markReady() {
    if (ready) return;
    ready = true;
    loadingEl.className = 'hidden';
    post({ type: 'ready' });
  }

  function onVmInit(instance) {
    vm = instance;
    window.giastScratch = { vm: vm };
    vm.on('PROJECT_CHANGED', function () {
      if (Date.now() < suppressChangesUntil) return;
      post({ type: 'changed' });
    });
    vm.on('PROJECT_RUN_START', function () { post({ type: 'run-state', running: true }); });
    vm.on('PROJECT_RUN_STOP', function () { post({ type: 'run-state', running: false }); });
    var waitForWorkspace = function () {
      if (vm.runtime && vm.runtime.targets && vm.runtime.targets.length > 0 && vm.renderer) {
        markReady();
      } else {
        setTimeout(waitForWorkspace, 100);
      }
    };
    waitForWorkspace();
  }

  gui.render({
    projectId: '0',
    canEditTitle: false,
    canSave: false,
    canShare: false,
    canCreateNew: false,
    canCreateCopy: false,
    canRemix: false,
    backpackVisible: false,
    showComingSoon: false,
    enableCommunity: false,
    isScratchDesktop: false,
    onVmInit: onVmInit
  });

  function reply(req, data, transfer) {
    post(Object.assign({ type: 'response', requestId: req.requestId }, data), transfer);
  }

  window.addEventListener('message', function (event) {
    if (event.origin !== window.location.origin || event.source !== window.parent) return;
    var req = event.data || {};
    if (req.target !== 'giast-scratch') return;
    if (!vm) { reply(req, { ok: false, error: 'Editor is still starting.' }); return; }
    switch (req.type) {
      case 'load': {
        suppressChangesUntil = Date.now() + 60000;
        vm.stopAll();
        var input = req.data;
        var promise = input ? vm.loadProject(input) : fetchDefaultProject();
        promise.then(function () {
          // the GUI emits some change events while it settles after a load
          suppressChangesUntil = Date.now() + 800;
          vm.renderer && vm.renderer.draw && vm.renderer.draw();
          reply(req, { ok: true });
        }).catch(function (e) {
          suppressChangesUntil = 0;
          reply(req, { ok: false, error: (e && e.message) || String(e) });
        });
        break;
      }
      case 'export': {
        vm.saveProjectSb3().then(function (blob) { return blob.arrayBuffer(); }).then(function (buf) {
          reply(req, { ok: true, data: buf }, [buf]);
        }).catch(function (e) { reply(req, { ok: false, error: (e && e.message) || String(e) }); });
        break;
      }
      case 'green-flag': vm.greenFlag(); reply(req, { ok: true }); break;
      case 'stop': vm.stopAll(); reply(req, { ok: true }); break;
      case 'info': {
        reply(req, {
          ok: true,
          info: {
            targets: vm.runtime.targets.filter(function (t) { return t.isOriginal; }).map(function (t) {
              return { name: t.getName(), isStage: t.isStage, blocks: Object.keys(t.blocks._blocks).length, costumes: t.getCostumes().length, sounds: t.getSounds().length, x: t.x, y: t.y };
            }),
            running: vm.runtime.threads.length > 0
          }
        });
        break;
      }
      default: reply(req, { ok: false, error: 'Unknown request ' + req.type });
    }
  });

  function fetchDefaultProject() {
    // the default project JSON is cached in builtin storage with id "0"? Rebuild from defaults.
    var assets = GUI.buildDefaultProject(storage.translator);
    var projectAsset = assets.find(function (a) { return a.assetType === 'Project'; });
    return vm.loadProject(projectAsset.data);
  }
})();
