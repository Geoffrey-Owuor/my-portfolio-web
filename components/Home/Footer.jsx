import FooterNav from "./FooterNav";
import FooterSocials from "./FooterSocials";
import ProfileLinks from "./ProfileLinks";

const Footer = () => {
  // Get the current year for the copyright
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="footer"
      // Use a subtle top border to separate it from the content above
      className="container-page py-8"
    >
      {/* Border div */}
      <div className="border-border-rule bleed-full mb-6 h-px border-t" />

      {/* Equal outer columns keep the middle centred over the name below;
          on phones it goes last. */}
      <div className="flex flex-col items-center gap-4 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-6">
        <FooterNav />

        {/* Copyright notice and personal accounts */}
        <div className="text-text-muted order-last flex items-center text-sm md:order-none">
          <p>
            &copy; <span className="font-mono">{currentYear}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono">Jeff</span>
          </p>
          <span aria-hidden="true" className="ml-2">
            ·
          </span>
          <FooterSocials />
        </div>

        {/* The same links and photo as the hero. */}
        <ProfileLinks tooltipSide="top" className="md:justify-self-end" />
      </div>
      {/* Large display name */}
      <div className="mt-6 overflow-hidden">
        <p
          className="text-border-subtle dark:text-surface-raised text-center font-mono text-7xl leading-none font-black tracking-wide select-none md:text-9xl"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, black 0%, transparent 90%)",
            maskImage: "linear-gradient(to bottom, black 0%, transparent 90%)",
          }}
        >
          Owuor
        </p>
      </div>
    </footer>
  );
};

export default Footer;
