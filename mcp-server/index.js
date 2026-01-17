require("dotenv").config();

const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const {
  ListToolsRequestSchema,
  CallToolRequestSchema
} = require("@modelcontextprotocol/sdk/types.js");

const BASE = process.env.BACKEND_BASE_URL || "http://localhost:5000";

async function httpJson(path, options = {}) {
  const url = `${BASE}${path}`;

  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const msg = typeof data === "string" ? data : (data && data.message) || res.statusText;
    throw new Error(`Backend ${res.status} ${path}: ${msg}`);
  }

  return data;
}

function isValidObjectId(id) {
  return typeof id === "string" && /^[a-fA-F0-9]{24}$/.test(id);
}

const server = new Server(
  { name: "auto-occasion-mcp", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// ✅ tools هنا
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "client_create",
        description: "Create a new client",
        inputSchema: {
          type: "object",
          properties: {
            firstName: { type: "string" },
            lastName: { type: "string" },
            phone: { type: "string" },
            email: { type: "string" }
          },
          required: ["firstName", "lastName"]
        }
      },
      {
        name: "client_list",
        description: "List all clients",
        inputSchema: { type: "object", properties: {} }
      },
      {
        name: "client_get",
        description: "Get client by id",
        inputSchema: {
          type: "object",
          properties: { id: { type: "string" } },
          required: ["id"]
        }
      },
      {
        name: "client_update",
        description: "Update client by id",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string" },
            firstName: { type: "string" },
            lastName: { type: "string" },
            phone: { type: "string" },
            email: { type: "string" }
          },
          required: ["id"]
        }
      },
      {
        name: "client_delete",
        description: "Delete client by id",
        inputSchema: {
          type: "object",
          properties: { id: { type: "string" } },
          required: ["id"]
        }
      }
    ]
  };
});

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const tool = req.params.name;
  const args = req.params.arguments || {};

  try {
    let result;

    if (tool === "client_create") {
      result = await httpJson("/api/clients", {
        method: "POST",
        body: JSON.stringify({
          firstName: args.firstName,
          lastName: args.lastName,
          phone: args.phone || "",
          email: args.email || ""
        })
      });
    } else if (tool === "client_list") {
      result = await httpJson("/api/clients", { method: "GET" });
    } else if (tool === "client_get") {
      if (!isValidObjectId(args.id)) throw new Error("id must be a valid Mongo ObjectId (24 hex chars)");
      result = await httpJson(`/api/clients/${args.id}`, { method: "GET" });
    } else if (tool === "client_update") {
      if (!isValidObjectId(args.id)) throw new Error("id must be a valid Mongo ObjectId (24 hex chars)");

      const body = {};
      if (args.firstName !== undefined) body.firstName = args.firstName;
      if (args.lastName !== undefined) body.lastName = args.lastName;
      if (args.phone !== undefined) body.phone = args.phone;
      if (args.email !== undefined) body.email = args.email;

      result = await httpJson(`/api/clients/${args.id}`, {
        method: "PUT",
        body: JSON.stringify(body)
      });
    } else if (tool === "client_delete") {
      if (!isValidObjectId(args.id)) throw new Error("id must be a valid Mongo ObjectId (24 hex chars)");
      result = await httpJson(`/api/clients/${args.id}`, { method: "DELETE" });
    } else {
      throw new Error(`Unknown tool: ${tool}`);
    }

    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }]
    };
  } catch (err) {
    return {
      isError: true,
      content: [{ type: "text", text: `❌ ${err.message}` }]
    };
  }
});

(async () => {
  const transport = new StdioServerTransport();
  await server.connect(transport);
})();
