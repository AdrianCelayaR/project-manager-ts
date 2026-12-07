import { newEnforcer, Enforcer } from "casbin";
import path from "path";

let enforcer: Enforcer | null = null;

export async function getEnforcer(): Promise<Enforcer> {
  if (enforcer) return enforcer;

  const modelPath = path.join(process.cwd(), "config", "casbin", "model.conf");
  const policyPath = path.join(process.cwd(), "config", "casbin", "policy.csv");

  enforcer = await newEnforcer(modelPath, policyPath);
  return enforcer;
}

export async function checkPermission(
  role: string,
  resource: string,
  action: string
): Promise<boolean> {
  const e = await getEnforcer();
  return e.enforce(role, resource, action);
}
