import { useCallback, useMemo, useRef, useState } from "react";
import type QRCodeStyling from "qr-code-styling";
import { ArrowDownToLine, Check, ChevronDown, CircleHelp, Copy, Download, Globe2, ImagePlus, Link2, Mail, MapPin, MessageCircle, Phone, QrCode, RotateCcw, ShieldCheck, Type, Wifi, UserRound } from "lucide-react";
import QRPreview from "./components/QRPreview";
import { buildPayload } from "./utils/qrPayload";
import type { QRSettings, QRType } from "./types";

const types: { id: QRType; label: string; icon: typeof Link2 }[] = [
  { id: "url", label: "Website", icon: Link2 }, { id: "text", label: "Text", icon: Type },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle }, { id: "wifi", label: "Wi-Fi", icon: Wifi },
  { id: "email", label: "Email", icon: Mail }, { id: "phone", label: "Phone", icon: Phone },
  { id: "contact", label: "Contact", icon: UserRound }, { id: "location", label: "Location", icon: MapPin }
];
const initialSettings: QRSettings = { foreground: "#171717", background: "#ffffff", dotStyle: "square", cornerStyle: "square", correction: "H", size: 280, margin: 12, logo: "" };
const initialData: Record<string, string> = { url: "https://example.com", text: "Hello from QR Studio!", phone: "", message: "", ssid: "", password: "", security: "WPA", hidden: "false", email: "", subject: "", body: "", name: "", organization: "", latitude: "", longitude: "" };

function Field({ label, value, onChange, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return <label className="field"><span>{label}</span><input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} /></label>;
}

export default function App() {
  const [active, setActive] = useState<QRType>("url");
  const [data, setData] = useState(initialData);
  const [settings, setSettings] = useState(initialSettings);
  const [qrInstance, setQrInstance] = useState<QRCodeStyling | null>(null);
  const [notice, setNotice] = useState("");
  const logoInput = useRef<HTMLInputElement>(null);
  const update = (key: string, value: string) => setData(prev => ({ ...prev, [key]: value }));
  const changeSetting = <K extends keyof QRSettings>(key: K, value: QRSettings[K]) => setSettings(prev => ({ ...prev, [key]: value }));
  const payload = useMemo(() => buildPayload(active, data), [active, data]);
  const valid = Boolean(payload.trim());
  const activeType = types.find(t => t.id === active)!;
  const notify = (message: string) => { setNotice(message); window.setTimeout(() => setNotice(""), 2200); };
  const download = useCallback(async (extension: "png" | "svg") => {
    if (!qrInstance || !valid) return;
    await qrInstance.download({ name: "qr-studio-code", extension });
    notify(`${extension.toUpperCase()} downloaded`);
  }, [qrInstance, valid]);
  const copyImage = async () => {
    if (!qrInstance || !valid) return;
    try {
      const blob = await qrInstance.getRawData("png");
      if (blob) { await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]); notify("QR image copied"); }
    } catch { notify("Image copy isn't supported in this browser"); }
  };
  const onLogo = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { notify("Please choose an image file"); return; }
    const reader = new FileReader();
    reader.onload = () => changeSetting("logo", String(reader.result));
    reader.readAsDataURL(file);
  };

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><QrCode size={21}/></span><span>qr<span className="brand-light">studio</span></span></a>
      <nav><a className="nav-active" href="#generator">Generator</a><a href="#how">How it works</a><a href="#privacy">Privacy</a></nav>
      <div className="top-right"><span className="free-pill"><span/> Always free</span><button className="help-button" title="Help"><CircleHelp size={19}/></button></div>
    </header>

    <main id="generator" className="main-wrap">
      <section className="intro">
        <div className="eyebrow"><span className="eyebrow-line"/> SIMPLE. PRIVATE. FREE.</div>
        <h1>Make it scannable<span>.</span></h1>
        <p>Create a QR code for anything. Customize it to make it yours, then download in seconds.</p>
      </section>

      <section className="workspace">
        <div className="editor-panel">
          <div className="panel-heading"><div><span className="step-label">STEP 01</span><h2>Choose your content</h2></div><span className="panel-count">01 / 03</span></div>
          <div className="type-grid">
            {types.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setActive(id)} className={`type-tile ${active === id ? "selected" : ""}`}><Icon size={17}/><span>{label}</span>{active === id && <Check className="tile-check" size={14}/>}</button>)}
          </div>
          <div className="form-area">
            <div className="form-title"><activeType.icon size={17}/><strong>{activeType.label} details</strong></div>
            {active === "url" && <Field label="Website URL" value={data.url} onChange={v => update("url", v)} placeholder="https://example.com"/>}
            {active === "text" && <label className="field"><span>Your text</span><textarea rows={4} value={data.text} onChange={e => update("text", e.target.value)} placeholder="Type something to encode..."/></label>}
            {active === "whatsapp" && <><Field label="Phone number (with country code)" value={data.phone} onChange={v => update("phone", v)} placeholder="919876543210"/><Field label="Pre-filled message (optional)" value={data.message} onChange={v => update("message", v)} placeholder="Hello! I'd like to know more."/></>}
            {active === "wifi" && <><Field label="Network name (SSID)" value={data.ssid} onChange={v => update("ssid", v)} placeholder="My Wi-Fi"/><Field label="Password" value={data.password} onChange={v => update("password", v)} placeholder="Your Wi-Fi password"/><label className="field"><span>Security</span><select value={data.security} onChange={e => update("security", e.target.value)}><option>WPA</option><option>WEP</option><option>nopass</option></select></label></>}
            {active === "email" && <><Field label="Email address" value={data.email} onChange={v => update("email", v)} placeholder="hello@example.com"/><Field label="Subject (optional)" value={data.subject} onChange={v => update("subject", v)} placeholder="Hello"/><Field label="Message (optional)" value={data.body} onChange={v => update("body", v)} placeholder="Write a message..."/></>}
            {active === "phone" && <Field label="Phone number" value={data.phone} onChange={v => update("phone", v)} placeholder="+91 98765 43210"/>}
            {active === "contact" && <><Field label="Full name" value={data.name} onChange={v => update("name", v)} placeholder="Alex Morgan"/><Field label="Phone (optional)" value={data.phone} onChange={v => update("phone", v)} placeholder="+91 98765 43210"/><Field label="Email (optional)" value={data.email} onChange={v => update("email", v)} placeholder="alex@example.com"/><Field label="Organization (optional)" value={data.organization} onChange={v => update("organization", v)} placeholder="Company name"/></>}
            {active === "location" && <div className="two-fields"><Field label="Latitude" value={data.latitude} onChange={v => update("latitude", v)} placeholder="34.0837"/><Field label="Longitude" value={data.longitude} onChange={v => update("longitude", v)} placeholder="74.7973"/></div>}
            <p className="field-hint">Your content is encoded on this device. Nothing is uploaded.</p>
          </div>

          <div className="section-divider"/>
          <div className="panel-heading compact"><div><span className="step-label">STEP 02</span><h2>Make it yours</h2></div><button className="reset-button" onClick={() => setSettings(initialSettings)}><RotateCcw size={13}/> Reset</button></div>
          <div className="custom-grid">
            <label className="field"><span>QR color</span><div className="color-control"><input aria-label="QR color" type="color" value={settings.foreground} onChange={e => changeSetting("foreground", e.target.value)}/><code>{settings.foreground}</code></div></label>
            <label className="field"><span>Background</span><div className="color-control"><input aria-label="Background color" type="color" value={settings.background} onChange={e => changeSetting("background", e.target.value)}/><code>{settings.background}</code></div></label>
            <label className="field"><span>Dot style</span><select value={settings.dotStyle} onChange={e => changeSetting("dotStyle", e.target.value as QRSettings["dotStyle"])}><option value="square">Square</option><option value="dots">Dots</option><option value="rounded">Rounded</option><option value="classy">Classy</option><option value="classy-rounded">Classy rounded</option><option value="extra-rounded">Extra rounded</option></select></label>
            <label className="field"><span>Corner style</span><select value={settings.cornerStyle} onChange={e => changeSetting("cornerStyle", e.target.value as QRSettings["cornerStyle"])}><option value="square">Square</option><option value="dot">Dot</option><option value="extra-rounded">Rounded</option></select></label>
          </div>
          <div className="field logo-field"><span>Brand logo <small>OPTIONAL</small></span><input ref={logoInput} hidden type="file" accept="image/*" onChange={e => onLogo(e.target.files?.[0])}/><button className="upload-button" onClick={() => logoInput.current?.click()}><ImagePlus size={16}/>{settings.logo ? "Change logo" : "Upload logo"}<span>PNG, JPG or SVG</span></button>{settings.logo && <button className="remove-logo" onClick={() => changeSetting("logo", "")}>Remove</button>}</div>
          <div className="field correction-field"><span>Error correction</span><div className="segmented">{(["L","M","Q","H"] as const).map(v => <button key={v} className={settings.correction === v ? "active" : ""} onClick={() => changeSetting("correction", v)}>{v}</button>)}</div><small>Higher correction helps the code remain readable if partially covered by a logo.</small></div>
        </div>

        <aside className="preview-panel">
          <div className="preview-top"><div><span className="step-label">STEP 03</span><h2>Your QR code</h2></div><span className="live-indicator"><span/> LIVE PREVIEW</span></div>
          <div className="preview-stage">
            {valid ? <QRPreview value={payload} settings={settings} onReady={setQrInstance}/> : <div className="preview-empty"><QrCode size={46}/><strong>Your QR will appear here</strong><span>Add your content to get started.</span></div>}
          </div>
          <div className="preview-meta"><span><ShieldCheck size={14}/> Scan-ready preview</span><span>{settings.size} × {settings.size}px</span></div>
          <div className="download-area">
            <button className="download-primary" disabled={!valid || !qrInstance} onClick={() => download("png")}><Download size={17}/> Download PNG <ArrowDownToLine size={16}/></button>
            <div className="download-secondary"><button disabled={!valid || !qrInstance} onClick={() => download("svg")}>Download SVG</button><button disabled={!valid || !qrInstance} onClick={copyImage}><Copy size={14}/> Copy image</button></div>
            <p>PNG for everyday use · SVG for crisp, scalable designs</p>
          </div>
          {notice && <div className="toast"><Check size={15}/>{notice}</div>}
          <div className="preview-note"><ShieldCheck size={17}/><div><strong>Your data stays yours.</strong><span>QR Studio generates codes locally in your browser. We never store or see your content.</span></div></div>
        </aside>
      </section>

      <section id="how" className="below-section"><div><span className="step-label">MADE TO BE SIMPLE</span><h2>Three steps. That's it.</h2></div><div className="three-steps"><article><span>01</span><strong>Choose a type</strong><p>Start with a link, contact, Wi-Fi network or something else.</p></article><article><span>02</span><strong>Make it yours</strong><p>Pick colors, a pattern and optionally add your logo.</p></article><article><span>03</span><strong>Download & share</strong><p>Export a crisp PNG or scalable SVG. Ready to scan.</p></article></div></section>
      <section id="privacy" className="privacy-strip"><ShieldCheck size={20}/><div><strong>Private by design.</strong><span>QR Studio works in your browser. Your data is never sent to a server.</span></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><QrCode size={18}/></span><span>qr<span className="brand-light">studio</span></span></a><span>Free QR codes. No strings attached.</span><span>© {new Date().getFullYear()} QR Studio</span></footer>
  </div>;
}