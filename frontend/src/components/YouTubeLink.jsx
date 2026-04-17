export default function YouTubeLink({ href, label = "YouTube" }) {
  return (
    <a
      href={href}
      className="youtube-link"
      target="_blank"
      rel="noreferrer"
      title="Watch on YouTube"
    >
      <span className="youtube-link__badge" aria-hidden>
        <img src="/youtube-simple.svg" alt="" width={22} height={22} className="youtube-link__logo" />
      </span>
      <span className="youtube-link__text">{label}</span>
    </a>
  );
}
