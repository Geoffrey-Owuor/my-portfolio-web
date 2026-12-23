import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { PAPERWORK, SIDE_SIZE, SKYLINE, TOOLS } from "@/utils/heroArt";
import { SITE_NAME } from "@/utils/metadata";

// The social preview cards, drawn by next/og (Satori): a card's own text
// and picture over the hero's sketched skyline. 1200x630 is the size
// summary_large_image expects. Satori only knows flexbox and inline styles,
// and takes PNG or JPEG, not WebP or AVIF, so pictures go through sharp.
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

// For a card whose text or picture can be edited: next/og's default is a year,
// at an address that doesn't change with the content.
export const EDITABLE_CARD = {
  headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
};

// The dark theme's tokens (styles/globals.css), as hex.
const COLORS = {
  surface: "#030712",
  raised: "#101828",
  text: "#f3f4f6",
  muted: "#99a1af",
  accent: "#60a5fa",
  rule: "#1e2939",
  node: "#4a5565",
  eye: "#5fe3f8",
};

const PICTURE_WIDTH = 500;

const svgUrl = (svg) =>
  `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

const drawShapes = (shapes) =>
  shapes
    .map(({ d, transform = "", solid, quiet }) =>
      solid
        ? `<path d="${d}" fill="${COLORS.surface}" stroke="none"/>`
        : `<path d="${d}" transform="${transform}" opacity="${quiet ? 0.6 : 1}"/>`,
    )
    .join("");

// The sketches behind a card's text. `scenes` are { shapes, x, y, scale }.
const backgroundUrl = (scenes, opacity = 1) =>
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="${OG_SIZE.width}" height="${OG_SIZE.height}" fill="none" stroke="${COLORS.node}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
<rect width="100%" height="100%" fill="${COLORS.surface}" stroke="none"/>
<g opacity="${opacity}">${scenes
    .map(
      ({ shapes, x, y, scale = 1 }) =>
        `<g transform="translate(${x} ${y}) scale(${scale})">${drawShapes(shapes)}</g>`,
    )
    .join("")}</g>
</svg>`);

// HeroBot at rest, smiling, with its colours filled in.
const BOT_URL =
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 62" width="216" height="186">
<path d="M36 5v8" stroke="${COLORS.accent}" stroke-width="2" stroke-linecap="round"/><circle cx="36" cy="4" r="3.5" fill="${COLORS.eye}"/>
<g fill="${COLORS.accent}"><rect x="1" y="27" width="7" height="14" rx="3.5"/><rect x="64" y="27" width="7" height="14" rx="3.5"/><rect x="6" y="12" width="60" height="45" rx="15"/></g>
<rect x="12" y="15" width="22" height="3" rx="1.5" fill="#fff" opacity="0.25"/><rect x="13" y="20" width="46" height="30" rx="10" fill="${COLORS.surface}"/>
<g fill="${COLORS.eye}"><rect x="24" y="28" width="6" height="9" rx="3"/><rect x="42" y="28" width="6" height="9" rx="3"/></g>
<path d="M30.5 41.5q5.5 4.5 11 0" fill="none" stroke="${COLORS.eye}" stroke-width="2" stroke-linecap="round"/>
<g fill="${COLORS.accent}" stroke="${COLORS.surface}" stroke-width="1.5"><ellipse cx="17" cy="57" rx="6.5" ry="4"/><ellipse cx="55" cy="57" rx="6.5" ry="4"/></g>
</svg>`);

const fill = { position: "absolute", top: 0, left: 0 };

const Backdrop = ({ scenes, opacity }) => (
  // eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser
  <img src={backgroundUrl(scenes, opacity)} {...OG_SIZE} style={fill} alt="" />
);

const frame = {
  width: "100%",
  height: "100%",
  display: "flex",
  position: "relative",
  background: COLORS.surface,
  color: COLORS.text,
};

/**
 * A picture ready for a card, cropped to its place. Resolves to
 * { src, width, height }, or to null when the bytes can't be decoded and the
 * card goes without. `position` is what the crop keeps.
 */
export const cardPicture = async (
  bytes,
  { height = 300, position = "centre" } = {},
) => {
  try {
    const jpeg = await sharp(bytes)
      .autoOrient()
      .resize({
        width: PICTURE_WIDTH,
        height,
        fit: "cover",
        position,
      })
      .flatten({ background: COLORS.raised })
      .jpeg({ quality: 85 })
      .toBuffer();
    return {
      src: `data:image/jpeg;base64,${jpeg.toString("base64")}`,
      width: PICTURE_WIDTH,
      height,
    };
  } catch (error) {
    console.error("Failed to prepare a preview card's picture:", error);
    return null;
  }
};

// Where the skyline and the bot stand, from the top.
const HOME_GROUND = 586;

/** The homepage's card: the hero in miniature. */
export const homeCard = () =>
  new ImageResponse(
    (
      <div
        style={{
          ...frame,
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Backdrop
          scenes={[
            { shapes: SKYLINE, x: OG_SIZE.width / 2, y: HOME_GROUND },
            { shapes: PAPERWORK, x: 24, y: 20, scale: 1.15 },
            {
              shapes: TOOLS,
              x: OG_SIZE.width - 24 - SIDE_SIZE.width * 1.15,
              y: 20,
              scale: 1.15,
            },
          ]}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
            paddingTop: 120,
          }}
        >
          <div style={{ fontSize: 78, letterSpacing: -2 }}>{SITE_NAME}</div>
          <div style={{ fontSize: 32, color: COLORS.muted }}>
            Full-stack developer · Nairobi, Kenya
          </div>
          <div style={{ fontSize: 28, color: COLORS.accent, marginTop: 8 }}>
            Projects · Skills · Blog
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            width: "100%",
            borderBottom: `2px solid ${COLORS.node}`,
            marginBottom: OG_SIZE.height - HOME_GROUND - 2,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori */}
          <img
            src={BOT_URL}
            width={128}
            height={110}
            style={{ marginBottom: -7 }}
            alt=""
          />
        </div>
      </div>
    ),
    OG_SIZE,
  );

// Long titles step down so they still fit beside a picture, or without one.
const titleSize = (title, narrow) => {
  if (narrow) return title.length > 55 ? 42 : title.length > 30 ? 50 : 58;
  return title.length > 90 ? 52 : title.length > 60 ? 60 : 68;
};

/**
 * Any other page's card: where it is (`path`), its title, optional `tags` and
 * a `meta` line, with a faint skyline along the bottom. `picture` (see
 * cardPicture) sits on the right.
 */
export const pageCard = async (
  { path, title, tags = [], meta, picture },
  options,
) => {
  const logo = await readFile(
    join(process.cwd(), "public/web-app-manifest-192x192.png"),
  );

  return new ImageResponse(
    (
      <div
        style={{
          ...frame,
          flexDirection: "column",
          padding: "56px 72px",
        }}
      >
        <Backdrop
          scenes={[
            { shapes: SKYLINE, x: OG_SIZE.width / 2, y: OG_SIZE.height },
          ]}
          opacity={0.75}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 28,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori */}
            <img
              src={`data:image/png;base64,${logo.toString("base64")}`}
              width={52}
              height={52}
              alt=""
            />
            <div style={{ color: COLORS.accent }}>{path}</div>
          </div>
          <div style={{ color: COLORS.muted }}>{SITE_NAME}</div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: 360,
            marginTop: 26,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 26,
              width: picture ? 508 : "100%",
            }}
          >
            <div
              style={{
                display: "block",
                fontSize: titleSize(title, Boolean(picture)),
                letterSpacing: -1.5,
                lineHeight: 1.15,
                lineClamp: picture ? 5 : 3,
              }}
            >
              {title}
            </div>
            {tags.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {tags.map((tag) => (
                  <div
                    key={tag}
                    style={{
                      fontSize: 22,
                      color: COLORS.muted,
                      background: COLORS.raised,
                      border: `1px solid ${COLORS.rule}`,
                      borderRadius: 8,
                      padding: "5px 14px",
                    }}
                  >
                    {tag}
                  </div>
                ))}
              </div>
            )}
            {meta && (
              <div style={{ fontSize: 26, color: COLORS.muted }}>{meta}</div>
            )}
          </div>
          {picture && (
            // eslint-disable-next-line @next/next/no-img-element -- rendered by Satori
            <img
              {...picture}
              style={{
                borderRadius: 16,
                border: `2px solid ${COLORS.rule}`,
              }}
              alt=""
            />
          )}
        </div>
      </div>
    ),
    { ...OG_SIZE, ...options },
  );
};
