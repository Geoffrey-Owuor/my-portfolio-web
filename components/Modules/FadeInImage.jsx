"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { isOptimizable } from "@/utils/imageHosts.mjs";

const Picture = ({
  src,
  blur,
  placeholder = null,
  alt = "",
  sizes,
  priority,
  position = "center",
}) => {
  const imageRef = useRef(null);
  // "initial" until the browser runs this. The server's image is never
  // hidden, so one that is already loaded (or a page without JS) just shows.
  const [status, setStatus] = useState("initial");

  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete) {
      // It may have failed before this ran, with nobody listening.
      if (image.naturalWidth === 0) setStatus("failed");
      return;
    }
    setStatus((current) => (current === "initial" ? "loading" : current));
  }, []);

  if (status === "failed") {
    return alt ? (
      <span role="img" aria-label={alt}>
        {placeholder}
      </span>
    ) : (
      placeholder
    );
  }

  return (
    <>
      {/* Leaves once the image has faded in, so it can't show through a
          transparent one. */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 block transition-opacity delay-500 duration-200 ${
          status === "loaded" ? "opacity-0" : ""
        }`}
      >
        {blur ? (
          // Scaled up a little, so the blur's soft edges are clipped.
          <span
            className="absolute inset-0 block scale-110 bg-cover blur-md"
            style={{
              backgroundImage: `url("${blur}")`,
              backgroundPosition: position,
            }}
          />
        ) : (
          placeholder
        )}
      </span>
      <Image
        ref={imageRef}
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={!isOptimizable(src)}
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("failed")}
        style={{ objectPosition: position }}
        className={`object-cover transition-opacity duration-500 ${
          status === "loading" ? "opacity-0" : ""
        }`}
      />
    </>
  );
};

/**
 * An image filling its (positioned, clipped) parent. Until it arrives its
 * blurred preview (`blur`, a data: URL) shows, then it fades in over it.
 * `placeholder` stands in for a missing preview, and for an image that fails.
 * All spans, so it can sit inside a paragraph.
 *
 * next/image's own placeholder="blur" isn't used: it always centres its crop.
 */
// Keyed by the image, so a replaced one starts over.
const FadeInImage = (props) => <Picture key={props.src} {...props} />;

export default FadeInImage;
