export default function LeetCodeLink({ href, label = "LeetCode" }) {
  return (
    <a
      href={href}
      className="leetcode-link"
      target="_blank"
      rel="noreferrer"
      title="Open on LeetCode"
    >
      <span className="leetcode-link__badge" aria-hidden>
        <img src="/leetcode-simple.svg" alt="" width={22} height={22} className="leetcode-link__logo" />
      </span>
      <span className="leetcode-link__text">{label}</span>
    </a>
  );
}
