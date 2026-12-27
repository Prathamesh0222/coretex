import { after, NextRequest, NextResponse } from "next/server";
import { handleError, parseBody, parseQuery, requireUser } from "@/lib/api";
import { createItem, listItems } from "@/services/item.service";
import { indexItemSafely } from "@/services/search.service";
import {
  CreateItemSchema,
  ListItemsSchema,
} from "@/validators/item.validator";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser(req);

    const filters = parseQuery(req, ListItemsSchema);
    const items = await listItems(user.id, filters);

    return NextResponse.json(items);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser(req);

    const input = await parseBody(req, CreateItemSchema);
    const item = await createItem(user.id, input);
    after(() => indexItemSafely(item.id));

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
