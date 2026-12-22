"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import ProjectPlaceholder from "./ProjectPlaceholder";

// A project's screenshot, filling its (positioned, clipped) parent. Until it
// arrives its blurred preview shows, then it fades in over it. The dotted
// placeholder stands in for a missing preview, and for an image that fails.
//
// next/image's own placeholder="blur" isn't used: it always centres its crop,
// and these are aligned to the top.
const Screenshot = ({ src, blur, slug, alt, sizes, priority }) => {
  const imageRef = useRef(null);
  // "initial" until the browser runs this. The server's image is never
  // hidden, so one that is already loaded (or a page without JS) just shows.
  const [status, setStatus] = useState("initial");

  useEffect(() => {
    if (imageRef.current?.complete) return;
    setStatus((current) => (current === "initial" ? "loading" : current));
  }, []);

  if (status === "failed") return <ProjectPlaceholder slug={slug} />;

  return (
    <>
      {/* Leaves once the image has faded in, so it can't show through a
          transparent one. */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 transition-opacity delay-500 duration-200 ${
          status === "loaded" ? "opacity-0" : ""
        }`}
      >
        {blur ? (
          // Scaled up a little, so the blur's soft edges are clipped.
          <div
            className="absolute inset-0 scale-110 bg-cover bg-top blur-md"
            style={{ backgroundImage: `url("${blur}")` }}
          />
        ) : (
          <ProjectPlaceholder slug={slug} />
        )}
      </div>
      <Image
        ref={imageRef}
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("failed")}
        className={`object-cover object-top transition-opacity duration-500 ${
          status === "loading" ? "opacity-0" : ""
        }`}
      />
    </>
  );
};

// Keyed by the image, so a replaced one starts over.
const ProjectImage = (props) => <Screenshot key={props.src} {...props} />;

export default ProjectImage;
