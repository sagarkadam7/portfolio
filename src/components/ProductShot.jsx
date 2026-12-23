import { shot } from "../data/content.js";

// A product screenshot at the size the layout needs.
export default function ProductShot({ name, sizes, alt = "", className, ...rest }) {
  return <img className={className} {...shot(name)} sizes={sizes} alt={alt} decoding="async" {...rest} />;
}
