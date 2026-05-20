const ts = require('typescript');
const fs = require('fs');
const path = require('path');
const p = path.resolve(process.cwd(), 'settingsAndConfig-app/tests/pages/settingsAndConfig/EmailIntegrationsView.test.tsx');
const src = fs.readFileSync(p, 'utf8');
const sf = ts.createSourceFile(p, src, ts.ScriptTarget.ESNext, /*setParentNodes*/ true, ts.ScriptKind.TSX);
const diagnostics = ts.getPreEmitDiagnostics(ts.createProgram([p], {}));
console.log('Source length:', src.length);
if (sf && sf.parseDiagnostics && sf.parseDiagnostics.length) {
  console.log('Parse diagnostics:', sf.parseDiagnostics);
} else {
  console.log('No parse diagnostics from createSourceFile.');
}

if (diagnostics && diagnostics.length) {
  console.log('Program diagnostics:');
  diagnostics.forEach(d => {
    const { line, character } = d.file.getLineAndCharacterOfPosition(d.start);
    console.log(`${d.messageText} (${d.file.fileName}:${line+1}:${character+1})`);
  });
} else {
  console.log('No program diagnostics');
}
