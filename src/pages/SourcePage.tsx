import { useEffect, useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { useTitle } from '../hooks/useTitle';
import { assetUrl } from '../utils/download';

interface InventoryItem { name: string; version: string; license: string; repository?: string; tarball?: string }

/**
 * AGPL-3.0 §13: users who interact with this program over a network must be
 * offered its Corresponding Source. This page is linked from every page footer.
 */
export function SourcePage() {
  useTitle('Source code');
  const [inv, setInv] = useState<InventoryItem[] | null>(null);
  useEffect(() => {
    fetch(assetUrl('licenses/inventory.json'))
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { packages: InventoryItem[] }) => setInv(d.packages))
      .catch(() => setInv([]));
  }, []);
  const extra = import.meta.env.VITE_SOURCE_URL;
  const agpl = (inv ?? []).filter((p) => /AGPL/i.test(p.license));
  return (
    <div className="page prose">
      <BrandLogo height={56} />
      <h1>Source code</h1>
      <p>
        GIAST CodeLab includes the Scratch 3.0 editor (scratch-gui, scratch-vm and related packages), which is licensed under the GNU Affero General Public License version 3 (AGPL-3.0). Because you use this program over a network, you have the right to receive its complete corresponding source code, at no charge, under the same licence.
      </p>
      <h2>Download the source</h2>
      <ul>
        <li>
          <a href={assetUrl('source/giast-codelab-source.zip')} download>
            GIAST CodeLab source code (ZIP)
          </a>{' '}
          : the exact source this site was built from, including the build scripts that copy and adjust the Scratch editor.
        </li>
        {extra && (
          <li>
            Source repository: <a href={extra}>{extra}</a>
          </li>
        )}
        <li>
          <a href={assetUrl('scratch/gui/LICENSE')}>The AGPL-3.0 licence text</a> (as shipped with scratch-gui) and the{' '}
          <a href={assetUrl('licenses/THIRD_PARTY_NOTICES.md')}>third-party notices</a>.
        </li>
      </ul>
      <h2>AGPL-licensed components used</h2>
      <p>
        These packages are used from npm at the exact versions below. Each npm package contains its own source (in its <code>src</code> folder) and the upstream repository is listed. The only change GIAST CodeLab makes to them is in <code>scripts/copy-scratch-gui.mjs</code>: the copied editor bundle loads its files from a configurable folder (the webpack public path) so it can be served under <code>/scratch/gui/</code>.
      </p>
      {inv === null ? (
        <p>Loading the list…</p>
      ) : agpl.length ? (
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Package</th>
              <th scope="col">Version</th>
              <th scope="col">Licence</th>
              <th scope="col">Source</th>
            </tr>
          </thead>
          <tbody>
            {agpl.map((p) => (
              <tr key={p.name}>
                <th scope="row">{p.name}</th>
                <td>{p.version}</td>
                <td>{p.license}</td>
                <td>
                  {p.tarball && <a href={p.tarball}>npm package</a>}
                  {p.tarball && p.repository && ' · '}
                  {p.repository && <a href={p.repository}>repository</a>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>
          The component list could not be loaded. See <code>docs/THIRD_PARTY_NOTICES.md</code> in the source download.
        </p>
      )}
      <h2>GIAST CodeLab’s own code</h2>
      <p>
        Because it is combined with AGPL-3.0 code in one program, the GIAST CodeLab application as a whole is distributed under AGPL-3.0-only. The lesson text is © GIAST; see <code>LICENSE</code>, <code>LICENSE-GIAST.md</code> and <code>docs/THIRD_PARTY_NOTICES.md</code> in the source download for details.
      </p>
    </div>
  );
}
