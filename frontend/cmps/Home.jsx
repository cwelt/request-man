import React, { useState, useEffect } from "react";
import { RequestForm } from './RequestForm.jsx';

export function Home() {
  return (
    <section className="home">
      <RequestForm />
    </section>
  );
}
