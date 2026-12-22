// The favicon's J, cropped from public/web-app-manifest-512x512.png to 50x80.
// Inlined so the name never shows as "eff" while an image loads.
const J_MARK =
  "data:image/webp;base64,UklGRnYGAABXRUJQVlA4WAoAAAAQAAAAMQAATwAAQUxQSDcCAAARoENtmyHb+qr+PrZt27Zthva5RsTItm9k39C2bdv2rb/+L9jo6u7LLCImAAUKstlnPfzhTz/X/6ffPyhAMOtJGnMbv0rnsdsYQ7R8XybzmPKnBSYs5kYGlsqhyze0cgnmMLJsW6gly7C3Anv+/XxegS8q8OW/n/0V2Pu3sL8COyqwm2oVYLkE20qXYXsFdlZgdwX2VmB/Bfb8D3Tg7+2bv4XvKuOkdF7gSiZwk1vk25/ua0DQ6xaugOQ5kiFN5IcQzP+KfLaxcznOSPemYNavDIGnooGrj8fd1DTKF9DxPQYy8lCI1CUY/gct1Z24lIGkRZ4o8Jl456WB4Doq0waeP/BnGkma8pklHjUd/NmMzGt1HXIMA2tX8tnjFg3q3H3MjicYmdo4935qHVQlGb75iaQytfH7rh8x1kWLIZKkKpMrH8RPtHrUNDNjgYEn4M9cRZrRyIn4pUQklY8CnzKWxGjGwL2Q58rEyPfbwp3HUBKaMfBoCJYyloaRr7eEQ+NXGEtCKjdAABxETWFJAq+DB4BGz1ATJFW+2REOgGC2mZUh8ucpENQUHMM/izEjGU3XIEPtHlcxFFJTLWxGhjqda3Aj/4yFWOAPS5Chns758xm1AA18cQQy1NsJdvxA1TSmynhucwhyugz9bzPGoJbDYojGh6dCBPnFYdbtSloIakbSTIMaqQ+vE4hHSi/AmFNfjaxpRpLG+Orp4wEvSC0eaDB2/5WPfPIbjT++d99FO0dngM8ccgIAVlA4IBgEAADQFQCdASoyAFAAPlEgjUSjoiEVm24kOAUEswBogqCpbxv+5fjN+QHyRWD+7bycemu96wNwB4sn7Ge8N0gHS4eiB5Y3sgfub6QEVHsJRHP59sV807fQGvXJpbHmC66n93PTu6/i8ivua2+FQZTjS9fox/xTu/Q2zYmGRs1jYeoIECoH2zpmv1zViJbbLIre6aHOkEegejf+M4jsUy5SSc+8lB0AMBDgqW6qF/qV+YeX8xAf7kPBigAA/v7us1/6qDWod+xlw0M83PFlafrbM6XUNOrZkNw89+FkOqR3hEu+ObzQjyV/2MG3jgfr/k34CmHndduvb/8Y2T6bh8WL/9Du/yd6G/n8cb2kywA/Do76l3LTQuEwlmdMadboV5q51RKrvne4k1MtFWUmD1OrEgLRlebrXlAbqx+jlEe5phNOClaW9fPEi31M5fJj9/3HcIyvyc9NYx6BXbQlQFd40Gu3sF0vnYtZA3xm1v73KYG4wBnl6+mjaJb0omhSraP3O5dS0qz2uGjHa0v9JYJdwAF5FX6YTfZBVFSluZ/XUYdClBzaRLayMJO4R7r7ei2188kR5BAYrBB8FlXRMTFwZRalC03v/mU59+dlLfLSii4+8TxUsTt4vWKIqEpM4lb4Hf+x7eog57fjkjlGZbd9CH0zvSoxfbXudQXjBKz0RDUH/nasDyrsYNmmtSOySRqhFNn3pAey+UkAEWqfxMuC6OaVej268c0NODGgkYaBMDuFvEXScDHiGAGzsWzNi2e/i4N3tEPLiwuVFM3Cf6OVfg1slv/k2nKt90r9FMm/5K/fNoNoLWe90ATVf/P/wps7weji02p+q2M4cP1bFC9inTdVaH68R/mPQzsrM6VFj18S8FO4YQv0W048uNVOnbbYlqtLI5XVrUndCzFa+PR3x/DZO8pghQjG4F2q8Lf7uQh8Hmz1Psqb4LdUjOUsD18vQpb2YkxjthIFq986Zzb8A7YmWy1ZOnJDkQ/+oim8aZ9FWPrYY3s85tJEERAtV1VuQ4Pvj3UG3mylwDChJhlZyel+0ATSGWjYfl5XTeRRsWeHVhGN8ZP58V9z7sG4RYWmUvIXsQpDLaB0Q4SGzJj0z0C+PVOyuYeW3E42EH609RrQnXZeI9NKbm/O4d7YKHcH0Ff3mP7wZevN9G/MXcaynTPOwzLG8ECmurZs0XAGSG7vb5xMxfCsllsdHzxe5Qrx70QQ4yhOQXuwjGOmfz7RYV9/U/rQ45UQ+bfgH2fnAJp0cBoeugH4JM39hqCG9ePaGsLc6RC24+FfUk53WW2OjlaaQUR4/CmzvSVL5yJVZdTCsTnm9yxO3YgjVx+LX5SuyUH/4X47d2Se/5oO2f/LkV7+D3g/y5Fe/hBujDuxIu5dF3HY1QMAAAAA";

// "Jeff" with the favicon as its J. The J is half a capital taller than the
// text and hangs below the baseline by that much. `cap` keeps the proportion
// in every font the switcher offers; the `em` values are for browsers without
// it. The negative bottom margin does the hanging, so the line's height and
// the text's position are the same as without the image.
// DM Mono has no semibold, so synthesis is off to stop the browser smearing it.
const Wordmark = () => (
  <span className="text-text-primary font-mono text-[17px] font-semibold whitespace-nowrap [font-synthesis-weight:none]">
    <span className="sr-only">Jeff</span>
    <span aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- inline data, nothing to optimise */}
      <img
        src={J_MARK}
        alt=""
        width={50}
        height={80}
        draggable={false}
        className="mr-px -mb-[0.35em] inline h-[1.05em] w-auto max-w-none align-baseline supports-[height:1cap]:-mb-[0.5cap] supports-[height:1cap]:h-[1.5cap]"
      />
      eff
    </span>
  </span>
);

export default Wordmark;
