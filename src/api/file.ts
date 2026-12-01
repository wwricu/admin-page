import {http} from "@/common.ts"
import {FilePasscodeRO} from "@/model/request.ts"
import {FileShareVO} from "@/model/response.ts"

export const fileListAPI = () => {
    return http.get<FileShareVO[]>('/file/list')
}

export const fileDeleteAPI = (key: string) => {
    return http.deleteVoid(`/file/${key}`)
}

export const fileSetPasscodeAPI = (filePasscodeRO: FilePasscodeRO) => {
    return http.putVoid('/file/passcode', filePasscodeRO)
}
