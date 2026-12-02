import React from "react";
import styles from "./Header.module.css";

const Header = () => {
  return (
    <div style={{ display: "flex", paddingLeft: 15 }}>
      <img height={50} src="/logo.png" alt="StudyDesk" />
    </div>
  );
};

export default Header;
