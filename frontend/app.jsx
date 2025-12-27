import React from "react";
import { createRoot } from "react-dom/client";
import { RootCmp } from "./RootCmp.jsx";

const elContainer = document.getElementById("root");
const root = createRoot(elContainer);
root.render(<RootCmp />);
