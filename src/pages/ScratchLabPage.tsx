import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useTitle } from '../hooks/useTitle';
import { SCRATCH_LAB_SLOT, ScratchPanel } from '../scratch/ScratchPanel';

/** Scratch playground: the lesson's Scratch workspace on its own page, with its own saved project. */
export function ScratchLabPage() {
  useTitle('Scratch Lab');
  return (
    <article className="page scratch-lab theme-bloom">
      <header className="scratch-lab-head">
        <h1>
          <Icon name="puzzle" size={34} /> Scratch Lab
        </h1>
        <p>
          Make any Scratch project you like: games, stories, animations. It is kept separate from your lesson projects, and you can find it again in <Link to="/my-work">My Work</Link>.
        </p>
      </header>
      <ScratchPanel lessonId={SCRATCH_LAB_SLOT} lessonName="Scratch Lab project" />
    </article>
  );
}
