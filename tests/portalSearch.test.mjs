import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  matchesSearch, normalizeSearch, documentSearchPath, filterModules, groupByUniqueCategory,
  safeReturnPath, safeDocumentUrl, versionLabel
} from '../src/lib/portalSearch.mjs'

test('search ignores accents, case, word order and punctuation', () => {
  assert.equal(normalizeSearch('  POLÍTICA DEL SIG '), 'politica del sig')
  assert.equal(matchesSearch('sig politica', 'POLÍTICA DEL SIG'), true)
  assert.equal(matchesSearch('sing-pt-go-sig-072', 'SING-PT-GO-SIG-072 PTS'), true)
  assert.equal(matchesSearch('redes mantenimiento', 'Mantenimiento', 'Redes'), true)
  assert.equal(matchesSearch('soldadura', 'Puesta a tierra'), false)
  assert.equal(matchesSearch('', 'Puesta a tierra'), true)
})

test('search can match description and category together', () => {
  const record = { nombre: 'SING-PT-GO-SIG-001', descripcion: 'Instalación de puesta a tierra', categorias: ['PTS Técnicos Eléctricos'], version: null }
  assert.equal(matchesSearch('electricos instalacion', record.nombre, record.descripcion, record.version, record.categorias), true)
})

test('document search encodes user input as a single parameter', () => {
  const path = documentSearchPath('  Código 01 & prueba?  ')
  assert.equal(new URL(path, 'https://portal.invalid').searchParams.get('q'), 'Código 01 & prueba?')
  assert.equal(documentSearchPath(' '), '/documentos')
  assert.equal(new URL(documentSearchPath('a'.repeat(250)), 'https://portal.invalid').searchParams.get('q').length, 200)
})

test('return route permits internal query strings and rejects external and normalized protocol-relative paths', () => {
  assert.equal(safeReturnPath('/documentos?q=seguridad+vial'), '/documentos?q=seguridad+vial')
  for (const path of ['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', '/.//evil.example','/%2f%2fevil.example', '/%5cevil.example', null]) {
    assert.equal(safeReturnPath(path), '/', String(path))
  }
})

test('global suggestions return only active, internal, matching modules', () => {
  const items = [
    { id: 1, nombre: 'Documentos', ruta: '/documentos', activo: true },
    { id: 2, nombre: 'Documentos históricos', ruta: '/historicos', activo: false },
    { id: 3, nombre: 'Documentos externos', ruta: 'https://external.example', activo: true },
    { id: 4, nombre: 'Campañas', ruta: '/campanas', activo: true },
    { id: 5, nombre: 'Documentos inseguros', ruta: '//external.example', activo: true },
  ]
  assert.deepEqual(filterModules(items, 'documentos').map(item => item.id), [1])
  assert.deepEqual(filterModules(items, ''), [])
})

test('grouping counts each record once and retains uncategorized records', () => {
  const a={id:1,categorias:['Eléctricos','Redes']}, b={id:2,categorias:['Redes']}, c={id:3,categorias:[]}
  assert.deepEqual(groupByUniqueCategory([a,b,c,a]).map(([cat, items])=>[cat,items.map(x=>x.id)]),
    [['Eléctricos',[1]],['Redes',[2]],['Sin categoría',[3]]])
  assert.deepEqual(groupByUniqueCategory([a,b], 'Redes').map(([cat, items])=>[cat,items.map(x=>x.id)]),
    [['Redes',[1,2]]])
})

test('missing versions are explicit, without inventing metadata', () => {
  assert.equal(versionLabel(null),'Versión no registrada')
  assert.equal(versionLabel(' '),'Versión no registrada')
  assert.equal(versionLabel('05'),'Versión 05')
  assert.equal(versionLabel(0),'Versión 0')
})

test('viewer uses only safe HTTPS links and blocks protocol/script credentials', () => {
  assert.equal(safeDocumentUrl(' https://drive.google.com/file/d/ejemplo/view '), 'https://drive.google.com/file/d/ejemplo/view')
  for (const url of [null,'javascript:alert(1)','http://example.com','https://user:pw@example.com','/relative']) {
    assert.equal(safeDocumentUrl(url), null)
  }
})
