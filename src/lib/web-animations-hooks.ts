import { useState, useEffect, useCallback } from "react";

export function useWebAnimation(id: string, keyframes: Keyframe[] | PropertyIndexedKeyframes | null, options?: number | KeyframeAnimationOptions) {
  const [animation, setAnimation] = useState<Animation | null>(null);

  useEffect(() => {
    const element = document.getElementById(id);
    if (element && keyframes) {
      const anim = element.animate(keyframes, options);
      setAnimation(anim);
      return () => anim.cancel();
    }
  }, [id, keyframes, options]);

  const play = useCallback(() => animation?.play(), [animation]);
  const pause = useCallback(() => animation?.pause(), [animation]);
  const cancel = useCallback(() => animation?.cancel(), [animation]);

  return { animation, play, pause, cancel };
}
