import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createItem } from "@/services/item.service";
import { createSpace } from "@/services/space.service";

async function main() {
  const { user } = await auth.api.signUpEmail({
    body: {
      name: "Tester",
      email: "test@gmail.com",
      password: "12345678",
    },
  });

  const space = await createSpace(user.id, {
    name: "Formula 1",
    description: "Races and analysis",
  });

  await createItem(user.id, {
    type: "YOUTUBE",
    title: "15 Times Opening Laps in F1 Were Pure Chaos",
    url: "https://www.youtube.com/watch?v=WtlHPTO0VDM",
    tags: ["f1", "racing"],
    spaceIds: [space.id],
  });

  await createItem(user.id, {
    type: "NOTE",
    title: "Reading list",
    content: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "Build a second brain" }],
        },
      ],
    },
    text: "Build a second brain",
    tags: ["ideas"],
    spaceIds: [],
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
