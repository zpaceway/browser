import { useCallback, useState } from "react";

const useToggle = (defaultValue: boolean) => {
  const [state, setState] = useState(defaultValue);
  const toggle = useCallback(() => setState((prev) => !prev), []);

  return [state, toggle] as const;
};

export default useToggle;
