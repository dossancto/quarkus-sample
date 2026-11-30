export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const MAX_IMAGE_SIZE_IN_MB = 5;

export type ImageProblem = 'invalidType' | 'tooLarge';

export function imageProblemOf(file: File): ImageProblem | null {
	if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return 'invalidType';
	if (file.size > MAX_IMAGE_SIZE_IN_MB * 1024 * 1024) return 'tooLarge';
	return null;
}

async function uploadToPresignedUrl(presignedUrl: string, file: File) {
	const uploaded = await fetch(presignedUrl, {
		method: 'PUT',
		headers: { 'Content-Type': file.type },
		body: file
	});

	if (!uploaded.ok) throw new Error('image upload failed');
}

export async function uploadUserAvatar(userId: string, file: File) {
	// const response = await putUsersUserIdAvatar(userId, { contentType: file.type });
	// if (response.status !== 200) throw new Error('avatar upload was refused');
	//
	// await uploadToPresignedUrl(response.data.presignedUrl, file);
}

export async function uploadOrganizationLogo(presignedUrl: string, file: File) {
	await uploadToPresignedUrl(presignedUrl, file);
}

export function initialsOf(name: string) {
	return name
		.split(' ')
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase())
		.join('');
}
