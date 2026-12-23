import { jourActuel } from '@/acces/appareil'
import { exigerSession } from '@/acces/session'
import { exporter } from '@/donnees/sauvegarde'

export async function GET() {
  await exigerSession()
  const contenu = JSON.stringify(await exporter(), null, 2)
  return new Response(contenu, {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'content-disposition': `attachment; filename="rootpath-${await jourActuel()}.json"`,
      'cache-control': 'no-store',
    },
  })
}
