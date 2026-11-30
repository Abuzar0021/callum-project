import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="motion-fade-up" style={{ maxWidth: 520 }}>
      <p className="type-meta" style={{ marginBottom: 8 }}>
        404
      </p>
      <h1 className="type-title" style={{ margin: "0 0 10px" }}>
        Page not found
      </h1>
      <p className="type-body" style={{ margin: "0 0 20px" }}>
        That URL is not in the Callum catalog or policy set.
      </p>
      <ButtonLink href="/">Back home</ButtonLink>
    </div>
  );
}
