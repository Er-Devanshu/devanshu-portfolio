import SmartLink from "./SmartLink";
import Icon from "./Icon";
import { track, trackName } from "../../lib/track";

// `track` names the analytics event; by default it is worked out from the link (Contact, LinkedIn…), see src/lib/track.js.
export default function Button({ to, variant = "primary", icon = "external", iconLeft, track: event = trackName(to), children }) {
  return (
    <SmartLink to={to} className={`btn btn-${variant}`} data-track={event} onClick={event ? () => track(event, { to }) : undefined}>
      {iconLeft && <Icon name={iconLeft} size={18} />}
      <span>{children}</span>
      {icon && <Icon name={icon} size={16} />}
    </SmartLink>
  );
}
