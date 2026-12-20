"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

export function ImagePicker({ value, onChange, label = "Profile picture", required = false, error }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!value) { setPreview(""); return; }
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  return (
    <div className="nh-image-picker">
      <span className="nh-image-picker-label">{label}{required ? " *" : ""}</span>
      <input ref={inputRef} className="nh-image-picker-input" type="file" accept="image/png,image/jpeg,image/webp,image/avif" onChange={(event) => onChange(event.target.files?.[0] || null)} />
      <div className="nh-image-picker-row">
        <button type="button" className="nh-image-picker-preview" onClick={() => inputRef.current?.click()} aria-label={"Choose " + label.toLowerCase()}>
          {preview ? <img src={preview} alt="Selected image preview" /> : <span><ImagePlus size={25} /><small>Choose image</small></span>}
        </button>
        <div className="nh-image-picker-copy">
          <strong>{value?.name || "No image selected"}</strong>
          <small>JPG, PNG, WEBP or AVIF · Maximum 5 MB</small>
          <button type="button" className="nh-image-picker-browse" onClick={() => inputRef.current?.click()}>Browse files</button>
          {value && <button type="button" className="nh-image-picker-remove" onClick={() => { onChange(null); if (inputRef.current) inputRef.current.value = ""; }}><X size={13} /> Remove image</button>}
        </div>
      </div>
      {error && <small className="nh-form-field-error">{error}</small>}
    </div>
  );
}
