import type { CraftInfo } from '../../engine/types';

const registry = 'GI Registry · IP India';
export function authority(url: string) {
  if (/^https:\/\/search\.ipindia\.gov\.in\/GIRPublicSearch\/Application\/Details\/[1-9]\d*$/.test(url)) return registry;
  if (/^https:\/\/ignca\.gov\.in\/PDF_data\/Report_Mapping_Indian_Textiles\.pdf#page=\d+$/.test(url))
    return 'IGNCA · Ministry of Culture';
  if (url === 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1854871') return 'Press Information Bureau';
}

export function giSummary(craft: CraftInfo) {
  if (craft.giStatus === 'yes' && craft.giNote && craft.sources.some(s=>authority(s.url)===registry))
    return { title:'Registered GI', detail:craft.giNote };
  if (craft.giNote?.startsWith('Application stage · '))
    return { title:'GI application', detail:craft.giNote.slice('Application stage · '.length) };
  return { title:'GI status unverified', detail:craft.giNote ?? 'We could not confirm a GI registration for this craft and region.' };
}