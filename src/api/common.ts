import {LoginStatus, PostFileUploadVO, SessionVO} from "@/model/response"
import {LoginRO} from "@/model/request.ts"
import {http} from "@/common.ts"


const UPLOAD_TIMEOUT = 5 * 60_000

export const uploadFileAPI = async (postId: number, file: File) => {
    const {put_url, ...fileUploadVO} = await http.post<PostFileUploadVO>('/post/upload', {
        post_id: postId,
        filename: file.name,
        size: file.size
    })
    const response = await fetch(put_url, {method: 'PUT', body: file, signal: AbortSignal.timeout(UPLOAD_TIMEOUT)})
    if (!response.ok) {
        throw new Error(`Upload failed (${response.status})`)
    }
    return fileUploadVO
}

export const loginAPI = (loginRO: LoginRO) => {
    return http.post<LoginStatus>('/login', loginRO)
}

export const logoutAPI = () => {
    return http.postVoid('/logout')
}

export const infoAPI = () => {
    return http.get<SessionVO[]>('/info')
}
