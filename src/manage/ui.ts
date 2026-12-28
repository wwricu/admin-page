import type {ReactNode} from 'react'
import {runCommandAPI} from '@/api/manage.ts'
import {ManageCommandEnum} from '@/model/enum.ts'

export type Action = {
    label: string
    confirm?: string
    success?: string
    danger?: boolean
    run: () => Promise<void> | void
}

export type Section = {key: string; title: string; actions: Action[]}

export type Dialog = {
    title: string
    width?: number
    input?: {placeholder: string}
    body?: (value: string, onChange: (value: string | ((prev: string) => string)) => void) => ReactNode
    value: string
    onSubmit?: (value: string) => Promise<void>
}

export type Ui = {
    notify: (content: string) => void
    dialog: (dialog: Dialog) => void
}

const commandAction = (label: string, command: ManageCommandEnum, confirm: string, success: string, danger = false): Action => ({
    label,
    confirm,
    success,
    danger,
    run: () => runCommandAPI(command),
})

export const system = (): Section => ({
    key: 'system',
    title: 'System',
    actions: [
        commandAction('Backup database', ManageCommandEnum.BACKUP, 'Sure to backup database? This will override cloud database', 'Database backup submitted'),
        commandAction('Reset database', ManageCommandEnum.RESTORE, 'Sure to reset database? Re-downloads the cloud backup and restarts the service.', 'Database reset submitted', true),
        commandAction('Rebuild search index', ManageCommandEnum.REBUILD_SEARCH_INDEX, 'Sure to rebuild the search index?', 'Search index rebuilt'),
        commandAction('Restart service', ManageCommandEnum.RESTART, 'Sure to restart the service?', 'Service restart submitted'),
    ],
})
