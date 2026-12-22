import { useId } from "react";

// The favicon's J as a vector. Same artwork as public/favicon.svg: change both.
// The ids are unique per copy: the navbar renders two and hides one, and a
// gradient inside a hidden SVG can stop painting the visible one.
const JMark = ({ className }) => {
  const prefix = useId().replace(/\W/g, "");
  const id = (name) => `j${prefix}-${name}`;
  const url = (name) => `url(#${id(name)})`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="100 8 311 496"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <clipPath id={id("shape")}>
          <path d="M254 60C254 28 272 8 306 8H411V310C411 420 340 504 240 504C160 504 100.500 448 100.500 391C100.500 357 118 332 144 322C155 347 180 367 212 367.500C240 367 254 350 254 318Z" />
        </clipPath>
        <linearGradient
          id={id("rim")}
          gradientUnits="userSpaceOnUse"
          x1="100"
          y1="0"
          x2="411"
          y2="0"
        >
          <stop stopColor="#5ad6ff" />
          <stop offset=".2" stopColor="#45b8fa" />
          <stop offset=".45" stopColor="#4e94f8" />
          <stop offset=".75" stopColor="#5672f8" />
          <stop offset="1" stopColor="#587df6" />
        </linearGradient>
        <linearGradient
          id={id("stem")}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="20"
          x2="0"
          y2="345"
        >
          <stop stopColor="#48c4fb" />
          <stop offset=".3" stopColor="#50c6fb" />
          <stop offset=".6" stopColor="#569ff9" />
          <stop offset=".85" stopColor="#5578f7" />
          <stop offset="1" stopColor="#4c48e6" />
        </linearGradient>
        <linearGradient
          id={id("base")}
          gradientUnits="userSpaceOnUse"
          x1="110"
          y1="0"
          x2="300"
          y2="0"
        >
          <stop stopColor="#34b4f6" />
          <stop offset=".3" stopColor="#1f8ae6" />
          <stop offset=".65" stopColor="#136bd0" />
          <stop offset="1" stopColor="#0a4db5" />
        </linearGradient>
        <linearGradient
          id={id("tail")}
          gradientUnits="userSpaceOnUse"
          x1="110"
          y1="0"
          x2="280"
          y2="0"
        >
          <stop stopColor="#38c4fa" />
          <stop offset=".25" stopColor="#2fb2f5" />
          <stop offset=".6" stopColor="#1f8ce7" />
          <stop offset="1" stopColor="#1268cc" />
        </linearGradient>
        <linearGradient
          id={id("band")}
          gradientUnits="userSpaceOnUse"
          x1="140"
          y1="0"
          x2="340"
          y2="0"
        >
          <stop stopColor="#2a9eef" />
          <stop offset=".25" stopColor="#1a78da" />
          <stop offset=".6" stopColor="#0f5fc6" />
          <stop offset="1" stopColor="#0a4db4" />
        </linearGradient>
        <linearGradient
          id={id("body")}
          gradientUnits="userSpaceOnUse"
          x1="150"
          y1="370"
          x2="360"
          y2="340"
        >
          <stop stopColor="#3cc6fa" />
          <stop offset=".25" stopColor="#2dabf3" />
          <stop offset=".6" stopColor="#1c86e4" />
          <stop offset="1" stopColor="#1068cc" />
        </linearGradient>
        <linearGradient
          id={id("ribbon")}
          gradientUnits="userSpaceOnUse"
          x1="145"
          y1="0"
          x2="230"
          y2="0"
        >
          <stop stopColor="#218fe8" />
          <stop offset="1" stopColor="#0b57be" />
        </linearGradient>
        <linearGradient
          id={id("tip")}
          gradientUnits="userSpaceOnUse"
          x1="280"
          y1="100"
          x2="411"
          y2="10"
        >
          <stop stopColor="#2090e9" />
          <stop offset=".5" stopColor="#2ba4f1" />
          <stop offset="1" stopColor="#45d0fb" />
        </linearGradient>
        <linearGradient
          id={id("fold")}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="30"
          x2="0"
          y2="300"
        >
          <stop stopColor="#2a9ff0" />
          <stop offset=".25" stopColor="#1b83e2" />
          <stop offset=".6" stopColor="#0f62c9" />
          <stop offset="1" stopColor="#0c58be" />
        </linearGradient>
        <linearGradient
          id={id("flame")}
          gradientUnits="userSpaceOnUse"
          x1="390"
          y1="60"
          x2="300"
          y2="300"
        >
          <stop stopColor="#2496ec" />
          <stop offset=".45" stopColor="#2fb2f6" />
          <stop offset="1" stopColor="#36c4fa" />
        </linearGradient>
        <linearGradient
          id={id("shade")}
          gradientUnits="userSpaceOnUse"
          x1="375"
          y1="300"
          x2="290"
          y2="390"
        >
          <stop stopColor="#0f62c8" />
          <stop offset="1" stopColor="#0f62c8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g clipPath={url("shape")}>
        <path fill={url("rim")} d="M96 0H416V510H96Z" />
        <path
          fill={url("base")}
          d="M411 240C410 370 350 492 228 492.500C160 492 109 440 109 388C109 360 124 336 144 322L300 330Z"
        />
        <path
          fill={url("tail")}
          d="M144 322C124 336 109 360 109 388C116 440 170 467 218 467C250 467 280 458 310 445L300 330Z"
        />
        <path
          fill={url("band")}
          d="M144 322C125 370 144 415 180 443C222 469 262 461 290 453C345 435 390 390 403 335L300 330Z"
        />
        <path
          fill={url("body")}
          d="M144 322C128 352 138 390 172 415C205 438 250 438 292 427C340 414 393 380 403 335L411 240V20L283 260Z"
        />
        <path
          fill={url("shade")}
          d="M411 165C404 225 380 280 350 322C322 356 290 382 240 388L250 432C340 420 393 380 403 335L411 240Z"
        />
        <path
          fill="#1c86e4"
          d="M411 25V165C404 225 380 280 350 322C322 356 290 382 240 388L340 230Z"
        />
        <path
          fill="#2597ed"
          d="M411 25C408 130 384 200 365 255C346 312 310 372 240 388L330 200Z"
        />
        <path
          fill={url("flame")}
          d="M411 22C407 130 358 205 340 255C330 290 318 325 294 352C272 376 240 391 205 391L250 340V120L390 50Z"
        />
        <path
          fill="#4accfc"
          d="M320 155C303 210 312 250 303 300C296 345 262 385 205 391L270 330V200Z"
        />
        <path
          fill={url("ribbon")}
          d="M144 322C142 362 170 389 210 389C255 389 283 350 283 285C283 245 290 212 311 173C342 116 398 100 411 20V0H250V340L212 366L150 320Z"
        />
        <path
          fill={url("stem")}
          d="M250 0H411V10C330 5 273 60 273 260C272 315 262 345 236 363L250 340Z"
        />
        <path
          fill="#62dafe"
          opacity=".55"
          d="M254 55C275 22 305 13 340 11C290 25 262 65 257 160H254Z"
        />
        <path
          fill="#5650f2"
          opacity=".6"
          d="M270 200L262 260C262 300 262 335 238 363C262 345 272 315 273 260Z"
        />
        <path
          fill={url("tip")}
          d="M411 8C340 5 310 45 297 65C281 95 277 125 274 165L300 110L400 45Z"
        />
        <path
          fill={url("fold")}
          d="M411 12C398 62 340 42 306 72C284 94 275 130 273 190V300C277 290 281 270 281 250C281 185 288 146 309 118C340 78 398 85 411 18Z"
        />
      </g>
    </svg>
  );
};

export default JMark;
