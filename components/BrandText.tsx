// Text that keeps "techcadd" in lowercase, even inside headings the CSS turns to uppercase.
export default function BrandText({ children }: { children: string }) {
  return children.split(/(techcadd)/i).map((part, i) =>
    i % 2 ? (
      <span key={i} className="keep-lower">
        techcadd
      </span>
    ) : (
      part
    )
  );
}
