import { useEffect, useRef } from "react";
import { mount } from "@menu-sdk/core";
import type { MenuSdkConfig } from "@menu-sdk/core";

export interface MenuAdminWidgetProps {
  config: MenuSdkConfig;
}

export function MenuAdminWidget({ config }: MenuAdminWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }
    const instance = mount(containerRef.current, config);
    return () => instance.unmount();
    // Depend on the primitive fields, not `config` itself — an inline object literal
    // passed by the host would otherwise be a new reference every render and remount
    // the widget unnecessarily.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.apiUrl, config.token, config.theme]);

  return <div ref={containerRef} />;
}
