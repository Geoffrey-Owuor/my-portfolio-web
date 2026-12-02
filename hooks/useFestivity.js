import { useEffect, useState } from "react";
import { activeFestivity } from "@/utils/festivities";

/**
 * The effect `setting` shows now, by the visitor's own calendar, or null.
 * Always null on the server and while hydrating: the page is cached, so only
 * the browser knows what day it is. Follows the date past midnight.
 */
export const useFestivity = (setting) => {
  const [active, setActive] = useState(null);

  useEffect(() => {
    let timer;
    const update = () => {
      const now = new Date();
      setActive(activeFestivity(setting, now));
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 50);
      clearTimeout(timer);
      timer = setTimeout(update, midnight - now);
    };
    update();
    // Timers stop while a device sleeps; catch up on return.
    const onVisible = () => {
      if (document.visibilityState === "visible") update();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [setting]);

  return active;
};
