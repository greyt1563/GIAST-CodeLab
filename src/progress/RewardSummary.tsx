/** Stars, points, streak and badges, with the next achievement. */
import { BADGES, currentStreak, longestStreak, nextBadge, totalPoints, totalStars } from './model';
import { clock, useLearner } from './store';

export function RewardSummary({ compact = false }: { compact?: boolean }) {
  const { state, status } = useLearner();
  if (status === 'loading') return null;
  const streak = currentStreak(state.practiceDays, clock.today());
  const best = longestStreak(state.practiceDays);
  const upcoming = nextBadge(state);
  const lessons = Object.keys(state.completions).length;
  return (
    <section className={`rewards${compact ? ' compact' : ''}`} aria-label="Your rewards" data-testid="rewards">
      <ul className="reward-stats">
        <li>
          <span className="reward-num">{totalStars(state)}</span> <span aria-hidden="true">⭐</span> stars
        </li>
        <li>
          <span className="reward-num">{totalPoints(state)}</span> points
        </li>
        <li>
          <span className="reward-num">{lessons}</span> {lessons === 1 ? 'lesson' : 'lessons'} finished
        </li>
        <li>
          <span className="reward-num">{streak}</span> <span aria-hidden="true">🔥</span> day streak{best > streak ? ` (best ${best})` : ''}
        </li>
      </ul>
      {!compact && (
        <ul className="badge-list" aria-label="Badges">
          {BADGES.map((b) => {
            const has = !!state.badges[b.id];
            return (
              <li key={b.id} className={has ? 'earned' : 'locked'} title={b.how}>
                <span className="badge-icon" aria-hidden="true">
                  {has ? b.icon : '🔒'}
                </span>
                <span className="badge-name">{b.name}</span>
                <span className="sr-only">{has ? ' (earned)' : ` (not earned yet: ${b.how})`}</span>
              </li>
            );
          })}
        </ul>
      )}
      {upcoming ? (
        <p className="next-badge">
          <strong>Next achievement:</strong> <span aria-hidden="true">{upcoming.icon}</span> {upcoming.name}. {upcoming.how}
        </p>
      ) : (
        <p className="next-badge">🏆 You have earned every badge!</p>
      )}
      {status === 'unavailable' && <p className="hint warn">This browser is not letting CodeLab save, so rewards will not be kept after you close the page.</p>}
    </section>
  );
}
