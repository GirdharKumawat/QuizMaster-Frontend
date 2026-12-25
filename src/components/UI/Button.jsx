import Loader from "./Loader";

const Button = ({
  children,
  variant = "primary",
  styleType = "classic",
  className = "",
  isLoading = false,
  disabled = false,
  ...props
}) => {
  const isDisabled = isLoading || disabled;
  const shapeClass = styleType === "classic" ? "" : "rounded-xl";

  const getColors = () => {
    if (variant === "secondary") return "bg-white text-black enabled:hover:bg-gray-50";

    if (styleType === "classic") {
      return "bg-[#FFD028] text-black enabled:hover:bg-[#FFE066]";
    }
    return "bg-[#8B5CF6] text-white enabled:hover:bg-[#7C3AED]";
  };

  const getStateClasses = () => {
    if (isLoading) return "cursor-wait opacity-90";
    if (disabled) return "opacity-50 cursor-not-allowed";
    return "neo-press cursor-pointer";
  };

  return (
    <button
      className={`
        neo-border neo-shadow
        px-5 py-2.5 font-semibold flex items-center justify-center gap-2
        ${shapeClass}
        ${getColors()}
        ${getStateClasses()}
        ${className}
      `}
      disabled={isDisabled}
      {...props}
    >
      {isLoading && <Loader size="sm" variant="spinner" />}
      {children}
    </button>
  );
};

export default Button;
