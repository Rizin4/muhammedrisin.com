/**
 * Each project drawn as the system it is. The orange line is the route the
 * data takes, everything else stays neutral. Only parts named in the project
 * descriptions are drawn.
 *
 * To add one: key it by the project name in lower case. Projects without a
 * drawing show their cover image, or their stack as a list.
 */
const box = (x, y, w, h, label) => ({ x, y, w, h, label });

const DIAGRAMS = {
  dropcode: {
    alt: "The sender uploads a file to cloud storage, and the receiver collects it with a 6-digit code",
    nodes: [
      box(0, 8, 96, 36, "Sender"),
      box(224, 8, 96, 36, "Receiver"),
      box(100, 124, 120, 36, "Cloud storage"),
    ],
    route: ["M48 44V142H100", "M220 142H272V44"],
    notes: [
      [58, 92, "File"],
      [262, 92, "6-digit code", "end"],
      [160, 178, "Cleaned up automatically", "middle"],
    ],
  },
  finpulse: {
    alt: "A client calls the API gateway, which looks up services through service discovery and routes to auth, customer and loan. Auth calls notification.",
    nodes: [
      box(0, 92, 56, 36, "Client"),
      box(76, 92, 92, 36, "API gateway"),
      box(64, 150, 116, 28, "Service discovery"),
      box(212, 0, 108, 28, "Notification"),
      box(212, 48, 108, 28, "Auth"),
      box(212, 96, 108, 28, "Customer"),
      box(212, 144, 108, 28, "Loan"),
    ],
    lines: ["M122 128V150", "M194 110V62H212", "M194 110H212", "M266 48V28"],
    route: ["M56 110H76", "M168 110H194V158H212"],
  },
  "next set": {
    alt: "Logged sets are saved in phone storage, the target rules read the last session, and the next target goes back to the workout",
    nodes: [
      box(0, 20, 92, 36, "Workout"),
      box(212, 20, 108, 36, "Phone storage"),
      box(104, 124, 112, 36, "Target rules"),
    ],
    route: ["M92 38H212", "M266 56V142H216", "M104 142H46V56"],
    notes: [
      [152, 28, "Logged sets", "middle"],
      [256, 94, "Last session", "end"],
      [56, 94, "Next target"],
    ],
  },
  "dr.assist": {
    alt: "Patient answers go from the React UI to a Django API, which produces a structured case report",
    nodes: [
      box(0, 70, 72, 36, "React UI"),
      box(100, 70, 88, 36, "Django API"),
      box(216, 24, 104, 128, ""),
    ],
    inner: ["M230 68H306", "M230 84H290", "M230 100H306", "M230 116H276"],
    route: ["M72 88H100", "M188 88H216"],
    notes: [
      [0, 126, "Patient answers"],
      [230, 48, "Case report"],
    ],
  },
  chatterbox: {
    alt: "Two clients exchange messages through the chat server over STOMP, and messages are saved to PostgreSQL",
    nodes: [
      box(0, 18, 80, 36, "Client A"),
      box(0, 122, 80, 36, "Client B"),
      box(104, 70, 92, 36, "Chat server"),
      box(232, 70, 88, 36, "PostgreSQL"),
    ],
    lines: ["M196 88H232"],
    route: ["M80 36H150V70", "M150 106V140H80"],
    notes: [
      [160, 40, "STOMP"],
      [214, 80, "JPA", "middle"],
    ],
  },
  "food order": {
    alt: "The REST API calls a service layer that handles menus and orders",
    nodes: [
      box(0, 70, 76, 36, "REST API"),
      box(108, 70, 92, 36, "Service layer"),
      box(240, 24, 80, 36, "Menu"),
      box(240, 116, 80, 36, "Orders"),
    ],
    lines: ["M220 88V42H240"],
    route: ["M76 88H108", "M200 88H220V134H240"],
  },
};

export function ProjectVisual({ project }) {
  const drawing = DIAGRAMS[project.name?.toLowerCase()];
  if (project.cover_url)
    return (
      <img
        src={project.cover_url}
        alt={`${project.name} screenshot`}
        loading="lazy"
        className="aspect-[16/10] w-full rounded-xl border border-line object-cover"
      />
    );
  if (!drawing) {
    const stack = project.stack_json || project.stack || [];
    return (
      <ul className="flex min-h-60 flex-col justify-center rounded-xl border border-line bg-raised px-6 py-4 font-mono text-sm text-soft">
        {stack.map((x) => (
          <li key={x} className="border-b border-line py-2 last:border-0">
            {x}
          </li>
        ))}
      </ul>
    );
  }
  const { alt, nodes, lines = [], inner = [], route, notes = [] } = drawing;
  return (
    <div className="grid min-h-60 place-items-center rounded-xl border border-line bg-raised px-3 py-8 sm:px-8">
      <svg
        viewBox="-1 -1 322 186"
        role="img"
        aria-label={alt}
        className="diagram w-full max-w-[420px]"
      >
        {lines.map((d) => (
          <path key={d} d={d} className="diagram-line" />
        ))}
        {route.map((d) => (
          <path key={d} d={d} className="diagram-route" />
        ))}
        {nodes.map((n) => (
          <g key={`${n.x}-${n.y}`}>
            <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="5" />
            {n.label && (
              <text x={n.x + n.w / 2} y={n.y + n.h / 2 + 4} textAnchor="middle">
                {n.label}
              </text>
            )}
          </g>
        ))}
        {inner.map((d) => (
          <path key={d} d={d} className="diagram-line" />
        ))}
        {notes.map(([x, y, text, anchor = "start"]) => (
          <text key={text} x={x} y={y} textAnchor={anchor} className="diagram-note">
            {text}
          </text>
        ))}
      </svg>
    </div>
  );
}
