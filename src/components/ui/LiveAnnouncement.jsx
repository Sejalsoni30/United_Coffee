/**
 * Visually hidden live status region for polite screen-reader announcements.
 */
export function LiveAnnouncement({
  id,
  message = '',
  politeness = 'polite',
  atomic = true,
  className = '',
}) {
  return (
    <div
      id={id}
      role="status"
      aria-live={politeness}
      aria-atomic={atomic}
      className={`sr-only ${className}`.trim()}
    >
      {message}
    </div>
  );
}
