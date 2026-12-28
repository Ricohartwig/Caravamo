/** Strukturierte Daten. "<" wird maskiert, damit Nutzereingaben das Skript nicht verlassen können. */
export const JsonLd = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
