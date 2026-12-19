import { useState } from "react";
import { FaEye, FaEyeSlash, FaLock } from "react-icons/fa";
import { IconInput } from "./AuthShell";

const PasswordInput = (props) => {
  const [visible, setVisible] = useState(false);
  return (
    <IconInput
      icon={<FaLock />}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="btn-icon text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          {visible ? <FaEyeSlash /> : <FaEye />}
        </button>
      }
      {...props}
    />
  );
};

export default PasswordInput;
