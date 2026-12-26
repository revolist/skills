import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';

const [directory, entry, query] = process.argv.slice(2);
if (!entry || entry.startsWith('.') || entry.startsWith('/'))
  throw Error(
    'Usage: node inspect-api.mjs APP PUBLIC_IMPORT [Export.member.path]',
  );
const app = resolve(directory);
const ts = createRequire(join(app, 'package.json'))('typescript');
const options = {
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  types: [],
  target: ts.ScriptTarget.ESNext,
  skipLibCheck: true,
};
const resolved = ts.resolveModuleName(
  entry,
  join(app, 'consumer.mts'),
  options,
  ts.sys,
).resolvedModule;
if (!resolved || !/\.d\.[cm]?ts$/.test(resolved.resolvedFileName))
  throw Error(
    'No bundled TypeScript declarations resolved. Check the host resolver and package exports.',
  );
const file = resolved.resolvedFileName;
for (let dir = dirname(file); dir !== dirname(dir); dir = dirname(dir)) {
  const manifest = join(dir, 'package.json');
  if (!existsSync(manifest)) continue;
  const pkg = JSON.parse(readFileSync(manifest, 'utf8'));
  if (pkg.name && pkg.version) {
    console.log(entry, '=>', pkg.name + '@' + pkg.version, file);
    break;
  }
}
const program = ts.createProgram([file], options);
const checker = program.getTypeChecker();
const mod = checker.getSymbolAtLocation(program.getSourceFile(file));
if (!mod) throw Error('No external module at ' + file);
const exports = checker.getExportsOfModule(mod);
function origin(symbol) {
  const decl = symbol.declarations?.[0];
  if (!decl) return '(synthetic)';
  const source = decl.getSourceFile();
  return (
    source.fileName +
    ':' +
    (source.getLineAndCharacterOfPosition(decl.getStart()).line + 1)
  );
}
function follow(symbol) {
  return symbol.flags & ts.SymbolFlags.Alias
    ? checker.getAliasedSymbol(symbol)
    : symbol;
}
if (!query) {
  for (const symbol of exports)
    console.log(symbol.name, origin(follow(symbol)));
} else {
  const [name, ...path] = query.split('.');
  const symbol = exports.find((item) => item.name === name);
  if (!symbol)
    throw Error('No public export ' + name + ' resolved from ' + entry);
  const target = follow(symbol);
  console.log(name, origin(target));
  const type =
    target.flags & ts.SymbolFlags.Type
      ? checker.getDeclaredTypeOfSymbol(target)
      : checker.getTypeOfSymbol(target);
  const flags = ts.TypeFormatFlags.NoTruncation;
  function inspect(type, steps) {
    const current = checker.getNonNullableType(type);
    if (current.isUnion()) {
      for (const part of current.types) inspect(part, steps);
      return;
    }
    if (steps.length) {
      const member = checker.getPropertyOfType(current, steps[0]);
      if (!member) return;
      inspect(checker.getTypeOfSymbol(member), steps.slice(1));
      return;
    }
    found = true;
    console.log(checker.typeToString(type, undefined, flags));
    for (const signature of current.getCallSignatures())
      console.log(checker.signatureToString(signature, undefined, flags));
    if (!(current.flags & (ts.TypeFlags.Object | ts.TypeFlags.Intersection)))
      return;
    for (const prop of checker.getPropertiesOfType(current)) {
      if (
        prop.declarations?.some(
          (d) =>
            ts.getCombinedModifierFlags(d) &
              (ts.ModifierFlags.Private | ts.ModifierFlags.Protected) ||
            ts.isPrivateIdentifier(d.name ?? d),
        )
      )
        continue;
      console.log(
        prop.name + (prop.flags & ts.SymbolFlags.Optional ? '?' : ''),
        checker.typeToString(checker.getTypeOfSymbol(prop), undefined, flags),
        origin(prop),
      );
    }
  }
  let found = false;
  inspect(type, path);
  if (!found) throw Error('Unresolved member path ' + query);
}
