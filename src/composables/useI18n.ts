import { computed } from "vue";
import { getUILanguage } from "./language";
import type { WeekInfo } from "../types";

export type Language = "pt" | "it";

interface Translations {
  [key: string]: {
    pt: string;
    it: string;
  };
}

const translations: Translations = {
  // Navigation
  "nav.today": { pt: "Hoje", it: "Oggi" },
  "nav.path": { pt: "Caminho", it: "Cammino" },
  "nav.notebook": { pt: "Diário", it: "Diario" },
  "nav.progress": { pt: "Progresso", it: "Progresso" },
  "nav.profile": { pt: "Perfil", it: "Profilo" },

  // Page titles
  "page.today": { pt: "Hoje", it: "Oggi" },
  "page.path": { pt: "Caminho", it: "Cammino" },
  "page.progress": { pt: "Progresso", it: "Progresso" },
  "page.profile": { pt: "Perfil", it: "Profilo" },
  "page.about": { pt: "Sobre", it: "Informazioni" },
  "page.guide": { pt: "Como rezar", it: "Come pregare" },

  // Home / Today view
  "today.featured": { pt: "Em destaque", it: "In evidenza" },
  "today.today": { pt: "Hoje", it: "Oggi" },
  "today.tomorrow": { pt: "Amanhã", it: "Domani" },
  "today.yesterday": { pt: "Ontem", it: "Ieri" },
  "today.continue": { pt: "Continuar", it: "Continua" },
  "today.start": { pt: "Iniciar", it: "Inizia" },
  "today.read": { pt: "Ler", it: "Leggi" },
  "today.listen": { pt: "Ouvir", it: "Ascolta" },
  "today.complete": { pt: "Concluir", it: "Completa" },
  "today.unlocked": { pt: "Disponível", it: "Disponibile" },
  "today.locked": { pt: "Bloqueado", it: "Bloccato" },
  "today.coming_soon": { pt: "Em breve", it: "Prossimamente" },
  "today.also_today": { pt: "Também hoje", it: "Anche oggi" },

  // Journey / Path view
  "journey.title": { pt: "Caminho de oração", it: "Cammino di preghiera" },
  "journey.subtitle": { pt: "Trinta encontros do Advento ao Natal e a Palavra do dia para seguir rezando.", it: "Trenta incontri dall'Avvento al Natale e la Parola del giorno per continuare a pregare." },
  "journey.week": { pt: "Semana", it: "Settimana" },
  "journey.advent": { pt: "Advento", it: "Avvento" },
  "journey.christmas": { pt: "Natal", it: "Natale" },
  "journey.daily_label": { pt: "Palavra do dia", it: "Parola del giorno" },
  "journey.progress_general": { pt: "Progresso geral", it: "Progresso generale" },
  "journey.progress_path": { pt: "Progresso do caminho", it: "Progresso del cammino" },
  "journey.week_progress": { pt: "Progresso da semana", it: "Progresso della settimana" },
  "journey.completed": { pt: "Concluído", it: "Completato" },
  "journey.pending": { pt: "Pendente", it: "In sospeso" },
  "journey.journey": { pt: "Sua jornada", it: "Il tuo percorso" },
  "journey.summary": { pt: "Resumo da jornada", it: "Riepilogo del percorso" },
  "journey.next_meetings": { pt: "Próximos encontros", it: "Prossimi incontri" },
  "journey.walking_time": { pt: "Tempo de caminho", it: "Tempo di cammino" },
  "journey.come_lord": { pt: "Vem, Senhor Jesus.", it: "Vieni, Signore Gesù." },
  "journey.walking_text": { pt: "O Advento é tempo de caminho e de encontro. Como Maria se levantou e partiu apressada ao encontro de Isabel, também nós nos dispomos a um peregrinar interior, acompanhados dia após dia pelos Evangelhos.", it: "L'Avvento è tempo di cammino e di incontro. Come Maria si alzò e partì in fretta verso Elisabetta, anche noi ci disponiamo a un pellegrinaggio interiore, accompagnati giorno dopo giorno dai Vangeli." },
  "journey.current_week": { pt: "Semana atual", it: "Settimana attuale" },
  "journey.one_day_at_time": { pt: "Um dia de cada vez.", it: "Un giorno alla volta." },
  "journey.content_source": { pt: "As meditações são da Comunidade Missionária de Villaregia. A Palavra do dia é do Vatican News.", it: "Le meditazioni sono della Comunità Missionaria di Villaregia. La Parola del giorno è di Vatican News." },
  "journey.weeks_completed": { pt: "concluídas", it: "completate" },

  // Progress view
  "progress.title": { pt: "Seu progresso", it: "Il tuo progresso" },
  "progress.total": { pt: "Progresso total", it: "Progresso totale" },
  "progress.path_completed": { pt: "Caminho completo", it: "Cammino completo" },
  "progress.step_by_step": { pt: "Um passo de cada vez", it: "Un passo alla volta" },
  "progress.journey_walked": { pt: "Caminho percorrido", it: "Cammino percorso" },
  "progress.completed_meditations": { pt: "Encontros concluídos", it: "Incontri completati" },
  "progress.read_count": { pt: "Lidos", it: "Letti" },
  "progress.listened_count": { pt: "Ouvidos", it: "Ascoltati" },
  "progress.total_minutes": { pt: "Minutos de oração", it: "Minuti di preghiera" },
  "progress.current_streak": { pt: "Sequência atual", it: "Serie attuale" },
  "progress.longest_streak": { pt: "Maior sequência", it: "Serie più lunga" },
  "progress.today": { pt: "Hoje", it: "Oggi" },
  "progress.days": { pt: "dias", it: "giorni" },
  "progress.badges": { pt: "Conquistas", it: "Conquiste" },
  "progress.unlocked_badges": { pt: "Conquistas desbloqueadas", it: "Conquiste sbloccate" },
  "progress.locked_badges": { pt: "Conquistas bloqueadas", it: "Conquiste bloccate" },
  "progress.subtitle": { pt: "Cada leitura e cada escuta é um passo. Veja o caminho que já percorreu e as graças que ainda esperam por você.", it: "Ogni lettura e ogni ascolto è un passo. Guarda il cammino che hai già percorso e le grazie che ti aspettano ancora." },
  "progress.stats_label": { pt: "Estatísticas", it: "Statistiche" },
  "progress.thirty_meetings": { pt: "Encontros do caminho", it: "Incontri del cammino" },
  "progress.advent_calendar": { pt: "Calendário do caminho", it: "Calendario del cammino" },
  "progress.first_step_today": { pt: "O primeiro passo é hoje.", it: "Il primo passo è oggi." },
  "progress.continue_confidence": { pt: "Continue com confiança.", it: "Continua con fiducia." },

  // Profile view
  "profile.title": { pt: "Seu perfil", it: "Il tuo profilo" },
  "profile.pilgrim": { pt: "Peregrino do Advento", it: "Pellegrino d'Avvento" },
  "profile.edit_name": { pt: "Editar nome", it: "Modifica nome" },
  "profile.save": { pt: "Salvar", it: "Salva" },
  "profile.cancel": { pt: "Cancelar", it: "Annulla" },
  "profile.meetings": { pt: "encontros", it: "incontri" },
  "profile.days_streak": { pt: "dias", it: "giorni" },
  "profile.achievements": { pt: "conquistas", it: "conquiste" },
  "profile.appearance": { pt: "Aparência", it: "Aspetto" },
  "profile.theme": { pt: "Tema", it: "Tema" },
  "profile.theme_light": { pt: "Claro", it: "Chiaro" },
  "profile.theme_dark": { pt: "Escuro", it: "Scuro" },
  "profile.theme_system": { pt: "Sistema", it: "Sistema" },
  "profile.font_size": { pt: "Tamanho do texto", it: "Dimensione testo" },
  "profile.audio": { pt: "Áudio", it: "Audio" },
  "profile.voice": { pt: "Voz", it: "Voce" },
  "profile.voice_recorded": { pt: "Narração gravada · Português (Brasil)", it: "Narrazione registrata · Italiano" },
  "profile.voice_recorded_hint": { pt: "As meditações do livreto têm áudio próprio em cada idioma. As meditações diárias usam o áudio oficial do Vatican News (ou narração sintetizada equivalente); a voz do dispositivo fica como última reserva, se um arquivo não carregar.", it: "Le meditazioni del libretto hanno un audio proprio in ogni lingua. Le meditazioni quotidiane usano l'audio ufficiale di Vatican News (o una narrazione sintetizzata equivalente); la voce del dispositivo resta come ultima riserva, se un file non si carica." },
  "profile.voice_default": { pt: "Voz padrão do dispositivo", it: "Voce predefinita del dispositivo" },
  "profile.female_voices": { pt: "Vozes femininas", it: "Voci femminili" },
  "profile.male_voices": { pt: "Vozes masculinas", it: "Voci maschili" },
  "profile.other_voices": { pt: "Outras vozes", it: "Altre voci" },
  "profile.voice_hint_pt": { pt: "Recomendamos uma voz portuguesa para acompanhar o texto.", it: "Consigliamo una voce portoghese per accompagnare il testo." },
  "profile.voice_hint_it": { pt: "Recomendamos uma voz italiana para acompanhar o texto original.", it: "Consigliamo una voce italiana per accompagnare il testo originale." },
  "profile.voice_none": { pt: "Nenhuma voz adequada foi encontrada neste dispositivo. O áudio usará a voz padrão do sistema.", it: "Nessuna voce adatta trovata su questo dispositivo. L'audio userà la voce predefinita del sistema." },
  "profile.speed": { pt: "Velocidade", it: "Velocità" },
  "profile.auto_complete": { pt: "Concluir ao terminar o áudio", it: "Completa al termine dell'audio" },
  "profile.auto_complete_hint": { pt: "Marca a meditação como ouvida quando a reprodução chegar ao fim.", it: "Segna la meditazione come ascoltata quando la riproduzione termina." },
  "profile.journey": { pt: "Jornada", it: "Percorso" },
  "profile.free_mode": { pt: "Modo livre", it: "Modalità libera" },
  "profile.free_mode_hint": { pt: "Abre também os encontros de dias futuros. Útil para conhecer o conteúdo ou revisitar o caminho.", it: "Apre anche gli incontri dei giorni futuri. Utile per conoscere il contenuto o rivisitare il cammino." },
  "profile.language": { pt: "Idioma / Lingua", it: "Lingua / Idioma" },
  "profile.language_pt": { pt: "Português", it: "Portoghese" },
  "profile.language_it": { pt: "Italiano", it: "Italiano" },
  "profile.reset_journey": { pt: "Recomeçar jornada", it: "Ricominiciare il percorso" },
  "profile.reset_confirm": { pt: "Seu progresso e seus favoritos serão apagados. Esta ação não pode ser desfeita.", it: "Il tuo progresso e i tuoi preferiti saranno cancellati. Questa azione non può essere annullata." },
  "profile.reset_button": { pt: "Recomeçar", it: "Ricominiciare" },
  "profile.favorites": { pt: "Favoritos", it: "Preferiti" },
  "profile.notebook": { pt: "Meu diário", it: "Il mio diario" },
  "profile.notebook_hint": {
    pt: "Seu diário espiritual e seus favoritos em um só lugar",
    it: "Il tuo diario spirituale e i tuoi preferiti in un unico posto"
  },
  "profile.no_favorites": { pt: "Nenhum favorito ainda", it: "Nessun preferito ancora" },
  "profile.favorites_hint": { pt: "Toque no marcador de uma meditação para guardá-la aqui.", it: "Tocca il segnalibro di una meditazione per salvarla qui." },
  "profile.guide": { pt: "Como rezar", it: "Come pregare" },
  "profile.about": { pt: "Sobre o CMV Meditações", it: "Su CMV Meditazioni" },
  "profile.version": { pt: "versão", it: "versione" },
  "profile.source": { pt: "Conteúdo original da Comunidade Missionária de Villaregia. Palavra do dia do Vatican News.", it: "Contenuto originale della Comunità Missionaria di Villaregia. Parola del giorno di Vatican News." },
  "profile.privacy": { pt: "Seus dados ficam apenas neste dispositivo.", it: "I tuoi dati rimangono solo su questo dispositivo." },
  "profile.reset_toast": { pt: "Sua jornada foi reiniciada.", it: "Il tuo percorso è stato ricominiciato." },
  "profile.subtitle": { pt: "Um espaço para cuidar do seu ritmo de oração e das suas preferências.", it: "Uno spazio per curare il tuo ritmo di preghiera e le tue preferenze." },
  "profile.appearance_hint": { pt: "Escolha como o aplicativo se apresenta.", it: "Scegli come si presenta l'app." },
  "profile.audio_hint": { pt: "Preferências para ouvir as meditações.", it: "Preferenze per ascoltare le meditazioni." },
  "profile.journey_hint": { pt: "Controle o acesso aos encontros e o seu progresso.", it: "Controlla l'accesso agli incontri e il tuo progresso." },
  "profile.free_mode_on": { pt: "Todos os encontros estão abertos, inclusive os dias futuros.", it: "Tutti gli incontri sono aperti, inclusi i giorni futuri." },
  "profile.free_mode_off": { pt: "Os encontros abrem no dia. Ative para ler ou ouvir adiantado.", it: "Gli incontri si aprono nel giorno. Attiva per leggere o ascoltare in anticipo." },
  "profile.free_mode_active": { pt: "Modo livre ativo.", it: "Modalità libera attiva." },
  "profile.about_hint": { pt: "Fonte, créditos e privacidade.", it: "Fonte, crediti e privacy." },
  "profile.name_updated": { pt: "Nome atualizado.", it: "Nome aggiornato." },
  "profile.villaregia": { pt: "Site CMV", it: "Sito CMV" },
  "profile.villaregia_hint": { pt: "Notícias, missão e conteúdo original", it: "Notizie, missione e contenuto originale" },
  "profile.data": { pt: "Dados e sincronização", it: "Dati e sincronizzazione" },
  "profile.data_hint": { pt: "Leve seu progresso e seu diário para outro navegador ou dispositivo.", it: "Porta i tuoi progressi e il tuo diario su un altro browser o dispositivo." },
  "profile.export": { pt: "Exportar dados", it: "Esporta dati" },
  "profile.export_hint": { pt: "Salva um arquivo com progresso, favoritos e diário.", it: "Salva un file con progressi, preferiti e diario." },
  "profile.export_done": { pt: "Arquivo exportado.", it: "File esportato." },
  "profile.import": { pt: "Importar e mesclar", it: "Importa e unisci" },
  "profile.import_hint": { pt: "Escolha o arquivo exportado em outro dispositivo. Os dados são somados, sem apagar o que já existe.", it: "Scegli il file esportato su un altro dispositivo. I dati vengono uniti, senza cancellare quelli esistenti." },
  "profile.import_done": { pt: "Dados mesclados:", it: "Dati uniti:" },
  "profile.import_error": { pt: "Não foi possível ler este arquivo.", it: "Impossibile leggere questo file." },

  // Meditation view
  "meditation.read": { pt: "Marcar como lido", it: "Segna come letto" },
  "meditation.listen": { pt: "Marcar como ouvido", it: "Segna come ascoltato" },
  "meditation.unread": { pt: "Desmarcar leitura", it: "Annulla lettura" },
  "meditation.unlistened": { pt: "Desmarcar áudio", it: "Annulla ascolto" },
  "meditation.progress_removed": { pt: "Progresso deste encontro removido.", it: "Progresso di questo incontro rimosso." },
  "meditation.bookmark": { pt: "Favoritar", it: "Aggiungi ai preferiti" },
  "meditation.unbookmark": { pt: "Remover favorito", it: "Rimuovi dai preferiti" },
  "meditation.share": { pt: "Compartilhar", it: "Condividi" },
  "meditation.font_size": { pt: "Tamanho da fonte", it: "Dimensione carattere" },
  "meditation.original_text": { pt: "Texto original em italiano", it: "Testo originale in italiano" },
  "meditation.translated_text": { pt: "Texto em português", it: "Testo in portoghese" },
  "meditation.sections": { pt: "Seções", it: "Sezioni" },
  "meditation.reread": { pt: "Reler encontro", it: "Rileggi incontro" },
  "meditation.start": { pt: "Começar encontro", it: "Inizia incontro" },
  "meditation.completed": { pt: "Encontro concluído", it: "Incontro completato" },
  "meditation.already_prayed": { pt: "Você já rezou este encontro. Pode voltar sempre.", it: "Hai già pregato questo incontro. Puoi tornarci quando vuoi." },
  "meditation.for_heart": { pt: "Para guardar no coração", it: "Da custodire nel cuore" },
  "meditation.read_meditation": { pt: "Ler meditação", it: "Leggi la meditazione" },

  // Spiritual journal
  "journal.eyebrow": { pt: "Diário espiritual", it: "Diario spirituale" },
  "journal.title": { pt: "O que ficou no coração?", it: "Cosa è rimasto nel cuore?" },
  "journal.hint": {
    pt: "Escreva com calma o que esta meditação despertou em você. Suas anotações ficam salvas apenas neste dispositivo.",
    it: "Scrivi con calma ciò che questa meditazione ha suscitato in te. Le tue note restano salvate solo su questo dispositivo."
  },
  "journal.placeholder": {
    pt: "Hoje, esta Palavra me disse…",
    it: "Oggi questa Parola mi ha detto…"
  },
  "journal.note_label": { pt: "Minhas anotações", it: "Le mie annotazioni" },
  "journal.word_label": {
    pt: "O que quero viver/lembrar hoje",
    it: "Ciò che voglio vivere/ricordare oggi"
  },
  "journal.word_placeholder": {
    pt: "Uma frase curta para lembrar durante o dia…",
    it: "Una frase breve da ricordare durante il giorno…"
  },
  "journal.word_hint": {
    pt: "Se esta é a meditação de hoje, a palavra também aparece na tela inicial.",
    it: "Se questa è la meditazione di oggi, la parola appare anche nella schermata iniziale."
  },
  "journal.save": { pt: "Salvar anotação", it: "Salva nota" },
  "journal.saved": { pt: "Anotação salva.", it: "Nota salvata." },
  "journal.saved_at": { pt: "Salvo às", it: "Salvato alle" },
  "journal.delete": { pt: "Apagar anotação", it: "Elimina nota" },
  "journal.deleted": { pt: "Anotação apagada.", it: "Nota eliminata." },
  "journal.open_notebook": { pt: "Abrir meu diário", it: "Apri il mio diario" },
  "journal.autosave": {
    pt: "Salvo automaticamente neste dispositivo",
    it: "Salvato automaticamente su questo dispositivo"
  },

  // Notebook view
  "page.notebook": { pt: "Diário", it: "Diario" },
  "notebook.title": { pt: "Meu diário", it: "Il mio diario" },
  "notebook.favorites": { pt: "Favoritos", it: "Preferiti" },
  "notebook.progress_title": { pt: "Dias com anotação", it: "Giorni con note" },
  "notebook.progress_text": {
    pt: "dias do caminho com algo escrito",
    it: "giorni del cammino con qualcosa di scritto"
  },
  "notebook.delete_confirm": {
    pt: "Apagar esta anotação? Esta ação não pode ser desfeita.",
    it: "Eliminare questa nota? Questa azione non può essere annullata."
  },
  "notebook.subtitle": {
    pt: "Suas anotações espirituais, organizadas pelo dia do caminho em que nasceram.",
    it: "Le tue note spirituali, ordinate secondo il giorno del cammino in cui sono nate."
  },
  "notebook.entries": { pt: "anotações", it: "note" },
  "notebook.words": { pt: "palavras", it: "parole" },
  "notebook.search": {
    pt: "Buscar por anotação ou leitura…",
    it: "Cerca per nota o lettura…"
  },
  "notebook.clear_search": { pt: "Limpar busca", it: "Cancella ricerca" },
  "notebook.no_results": { pt: "Nenhuma anotação encontrada.", it: "Nessuna nota trovata." },
  "notebook.no_results_hint": { pt: "Tente buscar por outra palavra.", it: "Prova a cercare un'altra parola." },
  "notebook.empty_title": { pt: "Seu diário está em branco", it: "Il tuo diario è vuoto" },
  "notebook.empty_text": {
    pt: "Ao final de cada meditação você encontra um espaço para escrever o que ficou no coração.",
    it: "Alla fine di ogni meditazione trovi uno spazio per scrivere ciò che è rimasto nel cuore."
  },
  "notebook.empty_cta": { pt: "Ir para a meditação de hoje", it: "Vai alla meditazione di oggi" },
  "notebook.word_label": { pt: "O que quero viver/lembrar", it: "Ciò che voglio vivere/ricordare" },
  "notebook.updated": { pt: "Atualizado em", it: "Aggiornato il" },
  "notebook.open": { pt: "Abrir meditação", it: "Apri meditazione" },
  "notebook.delete": { pt: "Apagar anotação", it: "Elimina nota" },
  "notebook.deleted": { pt: "Anotação apagada.", it: "Nota eliminata." },
  "notebook.clear_word": { pt: "Remover palavra", it: "Rimuovi parola" },
  "notebook.word_cleared": { pt: "Palavra removida.", it: "Parola rimossa." },
  "notebook.today_word": { pt: "O que quero viver/lembrar hoje", it: "Ciò che voglio vivere/ricordare oggi" },
  "notebook.showing": { pt: "anotações encontradas", it: "note trovate" },
  "notebook.showing_one": { pt: "anotação encontrada", it: "nota trovata" },

  // Home – word to live
  "home.word_eyebrow": { pt: "Para lembrar durante o dia", it: "Da ricordare durante il giorno" },
  "home.word_title": { pt: "O que quero viver/lembrar hoje", it: "Ciò che voglio vivere/ricordare oggi" },
  "home.word_placeholder": {
    pt: "Escreva uma palavra ou um propósito para hoje…",
    it: "Scrivi una parola o un proposito per oggi…"
  },
  "home.word_save": { pt: "Guardar", it: "Custodisci" },
  "home.word_saved": { pt: "Palavra guardada para hoje.", it: "Parola custodita per oggi." },
  "home.word_hint": {
    pt: "Esta palavra ficará aqui sempre que você abrir o aplicativo.",
    it: "Questa parola resterà qui ogni volta che apri l'applicazione."
  },
  "home.word_from": { pt: "Da meditação", it: "Dalla meditazione" },
  "home.notebook": { pt: "Meu diário", it: "Il mio diario" },
  "home.last_note": { pt: "Última anotação", it: "Ultima nota" },
  "home.open_notebook": { pt: "Ver diário", it: "Vedi diario" },

  // Audio player
  "audio.play": { pt: "Retomar áudio", it: "Riprendi audio" },
  "audio.pause": { pt: "Pausar áudio", it: "Pausa audio" },
  "audio.restart": { pt: "Ouvir novamente", it: "Riascolta" },
  "audio.expand": { pt: "Expandir player", it: "Espandi player" },
  "audio.close": { pt: "Fechar áudio", it: "Chiudi audio" },
  "audio.listening_mode": { pt: "Modo escuta", it: "Modalità ascolto" },
  "audio.finished": { pt: "Áudio concluído", it: "Audio completato" },
  "audio.section": { pt: "Seção", it: "Sezione" },
  "audio.previous": { pt: "Trecho anterior", it: "Tratto precedente" },
  "audio.next": { pt: "Próximo trecho", it: "Tratto successivo" },
  "audio.speed": { pt: "Velocidade da leitura", it: "Velocità di lettura" },
  "audio.voice_select": { pt: "Voz da leitura", it: "Voce della lettura" },
  "audio.recorded_narration": { pt: "Narração gravada", it: "Narrazione registrata" },
  "audio.recorded_hint": { pt: "Áudio original da meditação · a voz do dispositivo é usada apenas se o arquivo não carregar", it: "Audio originale della meditazione · la voce del dispositivo è usata solo se il file non si carica" },
  "audio.hint": { pt: "Áudio gravado da meditação. Você pode continuar lendo enquanto ouve.", it: "Audio registrato della meditazione. Puoi continuare a leggere mentre ascolti." },
  "audio.official_audio": { pt: "Áudio oficial", it: "Audio ufficiale" },
  "audio.official_narration": { pt: "Narração oficial do Vatican News", it: "Narrazione ufficiale di Vatican News" },
  "audio.opening": { pt: "Abertura", it: "Apertura" },
  "audio.hint_pt": { pt: "Leitura em voz alta do texto em português. Você pode continuar lendo enquanto ouve.", it: "Lettura ad alta voce del testo in portoghese. Puoi continuare a leggere mentre ascolti." },
  "audio.hint_it": { pt: "Leitura em voz alta do texto original em italiano. Você pode continuar lendo enquanto ouve.", it: "Lettura ad alta voce del testo originale in italiano. Puoi continuare a leggere mentre ascolti." },

  // Welcome view
  "welcome.title": { pt: "Deus vem ao seu encontro.", it: "Dio viene incontro a te." },
  "welcome.subtitle": { pt: "Meditações diárias para caminhar do Advento ao Natal e continuar com a Palavra do dia, com leitura, áudio e um pequeno progresso a cada dia.", it: "Meditazioni quotidiane per camminare dall'Avvento al Natale e continuare con la Parola del giorno, con lettura, audio e un piccolo progresso ogni giorno." },
  "welcome.features_meetings": { pt: "encontros", it: "incontri" },
  "welcome.features_audio": { pt: "Áudio", it: "Audio" },
  "welcome.features_progress": { pt: "Progresso", it: "Progresso" },
  "welcome.language": { pt: "Idioma / Lingua", it: "Lingua / Idioma" },
  "welcome.name_label": { pt: "Como podemos chamar você?", it: "Come possiamo chiamarti?" },
  "welcome.name_placeholder": { pt: "Seu nome (opcional)", it: "Il tuo nome (opzionale)" },
  "welcome.start": { pt: "Começar", it: "Inizia" },
  "welcome.skip": { pt: "Explorar sem nome", it: "Esplora senza nome" },
  "welcome.note": { pt: "Conteúdo CMV e Vatican News · interface em português", it: "Contenuti CMV e Vatican News · interfaccia in italiano" },
  "welcome.brand_tag": { pt: "Comunidade Missionária de Villaregia", it: "Comunità Missionaria di Villaregia" },
  "welcome.season": { pt: "Advento, Natal e Tempo Comum 2026", it: "Avvento, Natale e Tempo Ordinario 2026" },

  // Common
  "common.loading": { pt: "Carregando...", it: "Caricamento..." },
  "common.error": { pt: "Erro", it: "Errore" },
  "common.retry": { pt: "Tentar novamente", it: "Riprova" },
  "common.close": { pt: "Fechar", it: "Chiudi" },
  "common.back": { pt: "Voltar", it: "Indietro" },
  "common.next": { pt: "Próximo", it: "Successivo" },
  "common.previous": { pt: "Anterior", it: "Precedente" },
  "common.done": { pt: "Concluído", it: "Completato" },
  "common.save": { pt: "Salvar", it: "Salva" },
  "common.delete": { pt: "Excluir", it: "Elimina" },
  "common.edit": { pt: "Editar", it: "Modifica" },
  "common.settings": { pt: "Configurações", it: "Impostazioni" },
  "common.language": { pt: "Idioma", it: "Lingua" },
  "common.continue": { pt: "Continuar", it: "Continua" },
  "common.see_all": { pt: "Ver todos", it: "Vedi tutti" },
  "common.in": { pt: "Em", it: "Tra" },
  "common.days": { pt: "dias", it: "giorni" },
  "common.tomorrow": { pt: "Amanhã", it: "Domani" },
  "common.opens_tomorrow": { pt: "Este encontro abre amanhã.", it: "Questo incontro si apre domani." },
  "common.opens_in": { pt: "Este encontro abre em", it: "Questo incontro si apre tra" },
  "common.theme_light": { pt: "Ativar tema claro", it: "Attiva tema chiaro" },
  "common.theme_dark": { pt: "Ativar tema escuro", it: "Attiva tema scuro" },
  "common.not_available": { pt: "Este encontro ainda não está disponível.", it: "Questo incontro non è ancora disponibile." },
  "common.completed": { pt: "concluídos", it: "completati" },
  "common.lang_changed_pt": { pt: "Idioma alterado para Português.", it: "Lingua cambiata in Portoghese." },
  "common.lang_changed_it": { pt: "Língua alterada para Italiano.", it: "Lingua cambiata in Italiano." },
  "common.your_name": { pt: "Como podemos chamar você?", it: "Come possiamo chiamarti?" },
  "common.cancel": { pt: "Cancelar", it: "Annulla" },
  "common.saved": { pt: "Guardados", it: "Salvati" },

  // Guide / How to pray
  "guide.title": { pt: "Como rezar", it: "Come pregare" },
  "guide.subtitle": { pt: "O método de Santo Inácio em dez passos", it: "Il metodo di Sant'Ignazio in dieci passi" },
  "guide.new_here": { pt: "Novo por aqui?", it: "Nuovo qui?" },
  "guide.ignatian_method": { pt: "Conheça o método de Santo Inácio", it: "Conosci il metodo di Sant'Ignazio" },
  "guide.ten_steps": { pt: "Dez passos simples para rezar com o coração inteiro.", it: "Dieci passi semplici per pregare con tutto il cuore." },

  // About
  "about.title": { pt: "Sobre o CMV Meditações", it: "Su CMV Meditazioni" },
  "about.source": { pt: "Fonte", it: "Fonte" },
  "about.credits": { pt: "Créditos", it: "Crediti" },
  "about.privacy": { pt: "Privacidade", it: "Privacy" },
  "about.version": { pt: "Versão", it: "Versione" },
  "about.hero_title": { pt: "Um pequeno companheiro<br /><em>para o Advento.</em>", it: "Un piccolo compagno<br /><em>per l'Avvento.</em>" },
  "about.hero_subtitle": { pt: "Um aplicativo de oração feito para acompanhar você dia após dia, com silêncio, Palavra e beleza.", it: "Un'app di preghiera fatta per accompagnarti giorno dopo giorno, con silenzio, Parola e bellezza." },
  "about.original_content": { pt: "Conteúdo original", it: "Contenuto originale" },
  "about.what_you_find": { pt: "O que você encontra", it: "Cosa troverai" },
  "about.made_to_pray": { pt: "Feito para rezar", it: "Fatto per pregare" },
  "about.feature_meditations_title": { pt: "Meditações diárias", it: "Meditazioni quotidiane" },
  "about.feature_meditations_text": { pt: "Do Advento ao Natal com o texto original do livreto e, depois, a Palavra do dia do Vatican News.", it: "Dall'Avvento al Natale con il testo originale del libretto e, poi, la Parola del giorno di Vatican News." },
  "about.feature_audio_title": { pt: "Leitura em voz alta", it: "Lettura ad alta voce" },
  "about.feature_audio_text": { pt: "Ouça cada meditação com a narração em áudio e acompanhe o trecho em destaque.", it: "Ascolta ogni meditazione con la narrazione audio e segui il brano in evidenza." },
  "about.feature_progress_title": { pt: "Progresso e conquistas", it: "Progresso e conquiste" },
  "about.feature_progress_text": { pt: "Sequência de dias, coroa do Advento, calendário e medalhas para guardar o caminho.", it: "Serie di giorni, corona d'Avvento, calendario e medaglie per custodire il cammino." },
  "about.feature_privacy_title": { pt: "Privacidade total", it: "Privacy totale" },
  "about.feature_privacy_text": { pt: "Tudo fica salvo apenas neste dispositivo. Sem conta, sem cadastro, sem rastreamento.", it: "Tutto rimane salvato solo su questo dispositivo. Nessun account, nessuna registrazione, nessun tracciamento." },
  "about.your_privacy": { pt: "Sua privacidade", it: "La tua privacy" },
  "about.privacy_description": { pt: "O CMV Meditações não coleta dados pessoais. Nome, progresso, favoritos e preferências ficam guardados no armazenamento local do seu navegador e podem ser apagados a qualquer momento no perfil.", it: "CMV Meditazioni non raccoglie dati personali. Nome, progresso, preferiti e preferenze rimangono salvati nella memoria locale del tuo browser e possono essere cancellati in qualsiasi momento dal profilo." },
  "about.no_registration": { pt: "Sem cadastro e sem login", it: "Nessuna registrazione e nessun login" },
  "about.no_ads_trackers": { pt: "Sem anúncios ou rastreadores", it: "Nessuna pubblicità o tracker" },
  "about.works_offline": { pt: "Funciona offline depois do primeiro acesso", it: "Funziona offline dopo il primo accesso" },
  "about.art_content": { pt: "Arte e conteúdo", it: "Arte e contenuto" },
  "about.credits_art_text": { pt: "As imagens que acompanham as semanas são obras de arte sacra em domínio público: Giotto, Ghirlandaio, Beato Angelico, Filippo Lippi e Lytras Nikiphoros.", it: "Le immagini che accompagnano le settimane sono opere di arte sacra di pubblico dominio: Giotto, Ghirlandaio, Beato Angelico, Filippo Lippi e Lytras Nikiphoros." },
  "about.credits_content_text": { pt: "As meditações do Advento e do Natal e as orações pertencem à Comunidade Missionária de Villaregia. A Palavra do dia é do Vatican News. O conteúdo é apresentado aqui para uso pessoal de oração e este aplicativo não tem fins comerciais.", it: "Le meditazioni dell'Avvento e del Natale e le preghiere appartengono alla Comunità Missionaria di Villaregia. La Parola del giorno è di Vatican News. Il contenuto è presentato qui per uso personale di preghiera e questa app non ha scopi commerciali." },
  "about.credits_note": { pt: "Texto original em italiano. Interface, leitura em voz alta e recursos de progresso desenvolvidos para esta edição.", it: "Testo originale in italiano. Interfaccia, lettura ad alta voce e funzioni di progresso sviluppate per questa edizione." },
  "about.guide_hint": { pt: "Conheça o método em dez passos.", it: "Scopri il metodo in dieci passi." },
  "about.cover_alt": { pt: "Adoração dos Magi, Giotto", it: "Adorazione dei Magi, Giotto" },  "about.footer": { pt: "Advento, Natal e Tempo Comum 2026 · Ano B<br />Feito com fé para acompanhar o seu caminho.", it: "Avvento, Natale e Tempo Ordinario 2026 · Anno B<br />Fatto con fede per accompagnare il tuo cammino." },

  // Home
  "home.advent_year": { pt: "Caminho 2026 · Ano B", it: "Cammino 2026 · Anno B" },
  "home.brand_tag": { pt: "Advento · Natal · Palavra do dia", it: "Avvento · Natale · Parola del giorno" },
  "home.greeting_sub": { pt: "Um pequeno encontro para hoje. Respire, abra o coração e deixe a Palavra encontrar você.", it: "Un piccolo incontro per oggi. Respira, apri il cuore e lascia che la Parola ti raggiunga." },
  "home.footer": { pt: "Conteúdo original da Comunidade Missionária de Villaregia. Palavra do dia do Vatican News. Leitura, áudio e progresso neste aplicativo.", it: "Contenuto originale della Comunità Missionaria di Villaregia. Parola del giorno di Vatican News. Lettura, audio e progresso in questa app." },

  // Meditation (extras)
  "meditation.not_found": { pt: "Encontro não encontrado", it: "Incontro non trovato" },
  "meditation.not_found_text": { pt: "Volte ao caminho e escolha uma meditação.", it: "Torna al cammino e scegli una meditazione." },
  "meditation.go_to_path": { pt: "Ir para o caminho", it: "Vai al cammino" },
  "meditation.future": { pt: "Encontro futuro", it: "Incontro futuro" },
  "meditation.wait_text": { pt: "O Advento é um caminho de espera: cada dia tem a sua graça.", it: "L'Avvento è un cammino di attesa: ogni giorno ha la sua grazia." },
  "meditation.enable_free": { pt: "Ativar modo livre", it: "Attiva modalità libera" },
  "meditation.back_to_path": { pt: "Voltar ao caminho", it: "Torna al cammino" },
  "meditation.free_note": { pt: "O modo livre permite abrir os encontros antes da data. Você pode desativá-lo no perfil.", it: "La modalità libera permette di aprire gli incontri prima della data. Puoi disattivarla dal profilo." },
  "meditation.remove_favorite": { pt: "Remover dos favoritos", it: "Rimuovi dai preferiti" },
  "meditation.save_favorite": { pt: "Guardar nos favoritos", it: "Salva nei preferiti" },
  "meditation.listen_meditation": { pt: "Ouvir meditação", it: "Ascolta la meditazione" },
  "meditation.sections_nav": { pt: "Seções da meditação", it: "Sezioni della meditazione" },
  "section.listen": { pt: "Ouvir esta seção", it: "Ascolta questa sezione" },
  "section.stop": { pt: "Parar o áudio desta seção", it: "Ferma l'audio di questa sezione" },
  "meditation.listen_all": { pt: "Ouvir tudo", it: "Ascolta tutto" },
  "meditation.listen_all_hint": { pt: "Meditação completa em áudio", it: "Meditazione completa in audio" },
  "meditation.read_slowly_title": { pt: "Leia com calma.", it: "Leggi con calma." },
  "meditation.read_slowly_text": { pt: "Se uma palavra tocar você, pare e repita. Você pode ouvir o texto a qualquer momento.", it: "Se una parola ti tocca, fermati e ripetila. Puoi ascoltare il testo in qualsiasi momento." },
  "meditation.completed_eyebrow": { pt: "Encontro concluído", it: "Incontro completato" },
  "meditation.ending_eyebrow": { pt: "Ao terminar", it: "Al termine" },
  "meditation.completed_title": { pt: "Guarde este encontro no coração.", it: "Custodisci questo incontro nel cuore." },
  "meditation.ending_title": { pt: "Faça este encontro seu.", it: "Fai tuo questo incontro." },
  "meditation.already_text": { pt: "Você já rezou esta meditação. Pode voltar sempre que precisar.", it: "Hai già pregato questa meditazione. Puoi tornarci ogni volta che ne hai bisogno." },
  "meditation.ending_text": { pt: "Marque o seu progresso ao concluir a leitura ou a escuta. Cada dia conta no seu caminho de oração.", it: "Segna il tuo progresso al termine della lettura o dell'ascolto. Ogni giorno conta nel tuo cammino di preghiera." },
  "meditation.complete_read": { pt: "Concluir leitura", it: "Completa la lettura" },
  "meditation.listen_complete": { pt: "Concluir escuta", it: "Completa l'ascolto" },
  "meditation.reread_short": { pt: "Reler", it: "Rileggi" },
  "meditation.listen_again": { pt: "Ouvir novamente", it: "Riascolta" },
  "meditation.back_home": { pt: "Voltar ao início", it: "Torna all'inizio" },
  "meditation.see_progress": { pt: "Ver progresso", it: "Vedi progresso" },
  "meditation.unmark": { pt: "Desmarcar este encontro", it: "Annulla questo incontro" },
  "meditation.next": { pt: "Próximo encontro", it: "Prossimo incontro" },
  "meditation.footer": { pt: "Meditação da Comunidade Missionária de Villaregia. Texto original em italiano; leitura em voz alta pelo dispositivo.", it: "Meditazione della Comunità Missionaria di Villaregia. Testo originale in italiano; lettura ad alta voce dal dispositivo." },
  "meditation.saved_toast": { pt: "Meditação guardada nos favoritos.", it: "Meditazione salvata nei preferiti." },
  "meditation.removed_toast": { pt: "Removida dos favoritos.", it: "Rimossa dai preferiti." },
  "meditation.link_copied": { pt: "Link copiado.", it: "Link copiato." },
  "meditation.audio_done": { pt: "Áudio concluído.", it: "Audio completato." },
  "meditation.speech_unavailable": { pt: "A leitura em voz alta não está disponível neste navegador.", it: "La lettura ad alta voce non è disponibile in questo browser." },
  "meditation.free_enabled": { pt: "Modo livre ativado. Todos os encontros estão abertos.", it: "Modalità libera attivata. Tutti gli incontri sono aperti." },

  // Audio (extras)
  "audio.meditation": { pt: "Meditação", it: "Meditazione" },
  "audio.close_sheet": { pt: "Fechar player", it: "Chiudi player" },
  "audio.pause_short": { pt: "Pausar", it: "Pausa" },
  "audio.continue_short": { pt: "Continuar", it: "Continua" },
  "audio.play_short": { pt: "Ouvir", it: "Ascolta" },
  "audio.tap_to_listen": { pt: "Toque para ouvir a meditação.", it: "Tocca per ascoltare la meditazione." },
  "audio.error_blocked": { pt: "O navegador bloqueou o áudio. Toque novamente para ouvir.", it: "Il browser ha bloccato l'audio. Tocca di nuovo per ascoltare." },
  "audio.error_playback": { pt: "Não foi possível reproduzir o áudio neste dispositivo.", it: "Impossibile riprodurre l'audio su questo dispositivo." },
  "audio.error_unsupported": { pt: "A leitura em voz alta não está disponível neste navegador. Você pode continuar lendo o texto.", it: "La lettura ad alta voce non è disponibile in questo browser. Puoi continuare a leggere il testo." },
  "audio.error_no_voice": { pt: "Nenhuma voz disponível para síntese de voz.", it: "Nessuna voce disponibile per la sintesi vocale." },

  // Guide (extras)
  "guide.method_label": { pt: "Método de oração", it: "Metodo di preghiera" },
  "guide.ignatius": { pt: "Santo Inácio de Loyola", it: "Sant'Ignazio di Loyola" },
  "guide.hero_title": { pt: "Como rezar<br /><em>com o coração inteiro.</em>", it: "Come pregare<br /><em>con tutto il cuore.</em>" },
  "guide.hero_sub": { pt: "Dez passos simples para transformar a leitura em encontro. Não é uma regra rígida, mas um caminho para escutar, dialogar e viver a Palavra.", it: "Dieci passi semplici per trasformare la lettura in incontro. Non è una regola rigida, ma un cammino per ascoltare, dialogare e vivere la Parola." },
  "guide.time": { pt: "15 a 20 minutos", it: "15-20 minuti" },
  "guide.ten_steps_chip": { pt: "10 passos", it: "10 passi" },
  "guide.silence": { pt: "Silêncio e escuta", it: "Silenzio e ascolto" },
  "guide.step_by_step": { pt: "Passo a passo", it: "Passo dopo passo" },
  "guide.the_ten_steps": { pt: "Os dez passos", it: "I dieci passi" },
  "guide.ignatius_short": { pt: "Santo Inácio", it: "Sant'Ignazio" },
  "guide.tips_eyebrow": { pt: "Para começar bem", it: "Per iniziare bene" },
  "guide.tips_title": { pt: "Pequenos conselhos", it: "Piccoli consigli" },
  "guide.ready": { pt: "Pronto para começar?", it: "Pronto per iniziare?" },
  "guide.back_today": { pt: "Voltar ao encontro de hoje", it: "Torna all'incontro di oggi" },
  "guide.breathe": { pt: "Respire fundo e abra o Evangelho.", it: "Respira profondamente e apri il Vangelo." },
  "guide.footer": { pt: "Método inspirado nos Exercícios Espirituais de Santo Inácio de Loyola. Texto adaptado para este aplicativo.", it: "Metodo ispirato agli Esercizi Spirituali di Sant'Ignazio di Loyola. Testo adattato per questa app." },
  "guide.daily_note": { pt: "As meditações do livreto seguem este método em dez passos. A Palavra do dia do Vatican News, a partir de 28 de dezembro, oferece leituras, Evangelho e comentário em uma estrutura mais simples: leia com calma, escute e registre a palavra que tocar seu coração.", it: "Le meditazioni del libretto seguono questo metodo in dieci passi. La Parola del giorno di Vatican News, dal 28 dicembre, offre letture, Vangelo e commento in una struttura più semplice: leggi con calma, ascolta e annota la parola che tocca il tuo cuore." },

  // Progress (extras)
  "progress.collection": { pt: "Sua coleção", it: "La tua collezione" },
  "progress.last_steps": { pt: "Últimos passos", it: "Ultimi passi" },
  "progress.recent": { pt: "Recentemente", it: "Di recente" },
  "progress.quote": { pt: "“A alegria do Evangelho enche o coração e a vida inteira daqueles que se encontram com Jesus.” — Papa Francisco", it: "«La gioia del Vangelo riempie il cuore e la vita intera di coloro che si incontrano con Gesù.» — Papa Francesco" },

  // Advent wreath
  "wreath.title": { pt: "Coroa do Advento", it: "Corona d'Avvento" },
  "wreath.aria": { pt: "Quatro velas do Advento", it: "Quattro candele d'Avvento" },
  "wreath.completed_of": { pt: "encontros concluídos", it: "incontri completati" },

  // Meditation row
  "row.available_soon": { pt: ", disponível em breve", it: ", disponibile presto" },
  "row.locked": { pt: "Concluído", it: "Completato" },

  // Celebration modal
  "celebration.completed": { pt: "Encontro concluído", it: "Incontro completato" },
  "celebration.read": { pt: "Você leu esta meditação", it: "Hai letto questa meditazione" },
  "celebration.listen": { pt: "Você ouviu esta meditação", it: "Hai ascoltato questa meditazione" },
  "celebration.streak_day": { pt: "dia de sequência", it: "giorno di serie" },
  "celebration.streak_days": { pt: "dias de sequência", it: "giorni di serie" },
  "celebration.meetings": { pt: "encontros", it: "incontri" },
  "celebration.minutes": { pt: "minutos", it: "minuti" },
  "celebration.new_badge": { pt: "Nova conquista", it: "Nuova conquista" },
  "celebration.quote": { pt: "“A Palavra se fez vida em você hoje.”", it: "«La Parola si è fatta vita in te oggi.»" },
  "celebration.amen": { pt: "Amém", it: "Amen" },
  "celebration.next": { pt: "Próximo encontro", it: "Prossimo incontro" },
  "celebration.see_progress": { pt: "Ver meu progresso", it: "Vedi il mio progresso" },

  // Misc
  "common.advent_2026": { pt: "Advento 2026", it: "Avvento 2026" },
  "common.out_of": { pt: "de", it: "su" },
  "common.steps": { pt: "passos", it: "passi" },
  "common.sections": { pt: "seções", it: "sezioni" },
  "common.audio": { pt: "Áudio", it: "Audio" },
  "common.reading": { pt: "Leitura", it: "Lettura" },
  "common.listening": { pt: "Escuta", it: "Ascolto" },
  "common.pause": { pt: "Pausar", it: "Pausa" },
  "common.focus_mode": { pt: "Modo foco", it: "Modalità concentrazione" },
  "common.exit_focus": { pt: "Sair do modo foco", it: "Esci dalla modalità concentrazione" },
  "common.decrease_text": { pt: "Diminuir texto", it: "Riduci testo" },
  "common.increase_text": { pt: "Aumentar texto", it: "Ingrandisci testo" },
  "common.main_navigation": { pt: "Navegação principal", it: "Navigazione principale" },
  "common.current_section": { pt: "Seção atual", it: "Sezione attuale" },
  "common.progress_label": { pt: "Progresso", it: "Progresso" },
  "journey.week_lower": { pt: "semanas", it: "settimane" },

  // Badges
  "badge.first.title": { pt: "Primeiro passo", it: "Primo passo" },
  "badge.first.desc": { pt: "Conclua sua primeira meditação.", it: "Completa la tua prima meditazione." },
  "badge.week1.title": { pt: "Coração vigilante", it: "Cuore vigilante" },
  "badge.week1.desc": { pt: "Conclua a primeira semana do Advento.", it: "Completa la prima settimana d'Avvento." },
  "badge.week2.title": { pt: "Preparai o caminho", it: "Preparate la via" },
  "badge.week2.desc": { pt: "Conclua a segunda semana do Advento.", it: "Completa la seconda settimana d'Avvento." },
  "badge.week3.title": { pt: "Alegra-te", it: "Rallegrati" },
  "badge.week3.desc": { pt: "Conclua a terceira semana do Advento.", it: "Completa la terza settimana d'Avvento." },
  "badge.week4.title": { pt: "Eis-me", it: "Eccomi" },
  "badge.week4.desc": { pt: "Conclua a quarta semana do Advento.", it: "Completa la quarta settimana d'Avvento." },
  "badge.streak7.title": { pt: "Sete dias de vigília", it: "Sette giorni di veglia" },
  "badge.streak7.desc": { pt: "Mantenha uma sequência de sete dias.", it: "Mantieni una serie di sette giorni." },
  "badge.listen5.title": { pt: "Ouvinte atento", it: "Ascoltatore attento" },
  "badge.listen5.desc": { pt: "Escute cinco meditações.", it: "Ascolta cinque meditazioni." },
  "badge.half.title": { pt: "Meio caminho", it: "Metà del cammino" },
  "badge.half.desc": { pt: "Conclua quinze meditações.", it: "Completa quindici meditazioni." },
  "badge.christmas.title": { pt: "Noite de luz", it: "Notte di luce" },
  "badge.christmas.desc": { pt: "Conclua as meditações do Natal.", it: "Completa le meditazioni del Natale." },
  "badge.night.title": { pt: "Vigília noturna", it: "Veglia notturna" },
  "badge.night.desc": { pt: "Conclua uma meditação depois das 21h.", it: "Completa una meditazione dopo le 21." },
  "badge.dawn.title": { pt: "Ao amanhecer", it: "All'alba" },
  "badge.dawn.desc": { pt: "Conclua uma meditação entre 5h e 7h.", it: "Completa una meditazione tra le 5 e le 7." },
  "badge.complete.title": { pt: "Caminho completo", it: "Cammino completo" },
  "badge.complete.desc": { pt: "Conclua todas as meditações do caminho.", it: "Completa tutte le meditazioni del cammino." },

  // Source attribution and daily content
  "source.eyebrow": { pt: "Fonte", it: "Fonte" },
  "source.attribution": { pt: "Conteúdo de", it: "Contenuto di" },
  "source.open": { pt: "Abrir no site", it: "Apri sul sito" },
  "source.daily_note": {
    pt: "Leituras e comentário do Vatican News, com o áudio oficial do Vatican News (ou narração sintetizada equivalente). Orações iniciais e finais gravadas com a voz da Comunidade Missionária de Villaregia.",
    it: "Letture e commento di Vatican News, con l'audio ufficiale di Vatican News (o narrazione sintetizzata equivalente). Preghiere iniziali e finali registrate con la voce della Comunità Missionaria di Villaregia."
  },
  "meditation.footer_daily": {
    pt: "Leituras e comentário do Vatican News, com áudio oficial. Orações iniciais e finais da Comunidade Missionária de Villaregia.",
    it: "Letture e commento di Vatican News, con audio ufficiale. Preghiere iniziali e finali della Comunità Missionaria di Villaregia."
  },
  "audio.daily_recorded_hint": {
    pt: "Áudio oficial do Vatican News para leituras e comentário; orações gravadas pela Comunidade Missionária de Villaregia. Se o áudio oficial não carregar, uma narração sintetizada equivalente é usada.",
    it: "Audio ufficiale di Vatican News per letture e commento; preghiere registrate dalla Comunità Missionaria di Villaregia. Se l'audio ufficiale non si carica, viene usata una narrazione sintetizzata equivalente."
  },
  "audio.daily_hint": {
    pt: "Conteúdo do Vatican News em áudio. Você pode continuar lendo enquanto ouve.",
    it: "Contenuto di Vatican News in audio. Puoi continuare a leggere mentre ascolti."
  },
};

// Localized label for a week card: Advent weeks, Christmas, and the daily Word.
export function weekLabel(
  week: Pick<WeekInfo, "number" | "kind" | "title" | "artist">
): string {
  if (week.kind === "daily" || week.number >= 6) {
    return week.artist || week.title;
  }
  if (week.number === 5) return translate("journey.christmas");
  return `${translate("journey.week")} ${week.number}`;
}

export function useI18n() {
  const t = (key: string, fallback?: string): string => {
    const lang = getUILanguage();
    const translation = translations[key];
    if (translation) {
      return translation[lang];
    }
    // Fallback: return key or provided fallback
    return fallback ?? key;
  };

  const tComputed = (key: string, fallback?: string) => {
    return computed(() => t(key, fallback));
  };

  return {
    t,
    tComputed,
    translations,
  };
}

// Helper for direct usage without composable (e.g., in setup())
export function translate(key: string, fallback?: string): string {
  const lang = getUILanguage();
  const translation = translations[key];
  if (translation) {
    return translation[lang];
  }
  return fallback ?? key;
}