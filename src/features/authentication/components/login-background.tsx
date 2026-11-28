export default function LoginBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Pontilhado */}
      <div className="login-background-pattern absolute inset-0" />

      {/* Linhas animadas */}
      <svg
        viewBox="0 0 1440 800"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        fill="none"
      >
        <path
          className="login-chart-line login-chart-line-1"
          d="M 0 550 L 270 510 L 410 620 L 520 480 L 700 700 L 850 520 L 1080 610 L 1210 440 L 1440 420"
        />

        <path
          className="login-chart-line login-chart-line-2"
          d="M 0 620 L 180 500 L 270 540 L 410 420 L 540 650 L 700 300 L 820 500 L 940 330 L 1080 450 L 1220 280 L 1440 120"
        />

        <path
          className="login-chart-line login-chart-line-3"
          d="M 700 800 L 820 600 L 960 680 L 1080 380 L 1200 300 L 1320 350 L 1440 390"
        />
      </svg>
    </div>
  );
}
