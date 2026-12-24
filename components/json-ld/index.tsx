// Server-rendered JSON-LD. Rendering this on the server puts the structured
// data in the initial HTML, so crawlers that do not run JavaScript still see it.

interface Props {
  id: string
  data: Record<string, unknown>
}

export default function JsonLd({ id, data }: Props) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  )
}
