import Link from "next/link";

export function SiteNav() {
  const links = [
    { href: "#loi-moi", label: "Lời mời" },
    { href: "#dia-diem", label: "Địa điểm" },
    { href: "#rsvp", label: "RSVP" }
  ];
  return (
    <nav aria-label="Điều hướng thiệp cưới" className="site-nav">
      <div className="section-shell nav-inner">
        <a className="site-wordmark" href="#loi-moi" aria-label="Minh và Hà, về đầu trang">M<span>&</span>H</a>
        <div className="site-links">
          {links.map(({ href, label }) => <Link key={href} href={href} prefetch={false} className={label === "RSVP" ? "nav-rsvp" : undefined}>{label}</Link>)}
        </div>
      </div>
    </nav>
  );
}
