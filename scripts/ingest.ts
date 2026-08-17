import { ingestBusinessUrl } from "../src/lib/ingest";

const url = process.argv[2] || "https://nationsecurity.com";

ingestBusinessUrl(url)
  .then((build) => {
    process.stdout.write(
      JSON.stringify(
        {
          id: build.id,
          name: build.profile.name,
          sourceKind: build.profile.sourceKind,
          phone: build.profile.phone,
          email: build.profile.email,
          services: build.profile.services,
          hours: build.profile.hours,
          faqs: build.profile.faqs.length,
          retellAgentId: build.retellAgentId,
          retellError: build.retellError,
        },
        null,
        2,
      ) + "\n",
    );
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
