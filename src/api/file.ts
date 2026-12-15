import {http} from "@/common.ts"
import {FileInfoVO, ShareReadVO} from "@/model/response.ts"

export const fileListAPI = () => {
    return http.get<FileInfoVO[]>('/share/list')
}

export const fileReadAPI = (key: string) => {
    return http.post<ShareReadVO>(`/share/${key}`, {})
}

export const fileDownloadAPI = (key: string) => {
    return fileReadAPI(key).then(({url}) => {
        if (url !== null) {
            location.href = url
        }
    })
}

export const fileDeleteAPI = (key: string) => {
    return http.deleteVoid(`/share/${key}`)
}
