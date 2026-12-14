import {http} from "@/common.ts"
import {FileInfoVO} from "@/model/response.ts"

export const fileListAPI = () => {
    return http.get<FileInfoVO[]>('/share/list')
}

export const fileDownloadAPI = (key: string) => {
    return http.post<string>(`/share/${key}`, {read: 'file'}).then((url) => {
        location.href = url
    })
}

export const fileDeleteAPI = (key: string) => {
    return http.deleteVoid(`/share/${key}`)
}
