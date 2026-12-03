import {http} from "@/common.ts"
import {FileInfoVO} from "@/model/response.ts"

export const fileListAPI = () => {
    return http.get<FileInfoVO[]>('/file/list')
}

export const fileDeleteAPI = (key: string) => {
    return http.deleteVoid(`/file/${key}`)
}
