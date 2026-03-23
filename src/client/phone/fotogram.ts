import { NUI } from '@/nui/browser';

const sendToUI = (eventName: string, payload: any) => {
	NUI.call(eventName, JSON.stringify(payload));
};

mp.events.add('phone:fotogram:getFeed', async () => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:getFeed');
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:feed', data);
	} catch (e) {
		sendToUI('phone:fotogram:feed', { success: false, feed: [] });
	}
});

mp.events.add('phone:fotogram:getStories', async () => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:getStories');
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:stories', data);
	} catch (e) {
		sendToUI('phone:fotogram:stories', { success: false, stories: [] });
	}
});

mp.events.add('phone:fotogram:createPost', async (payloadJson: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:createPost', payloadJson);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:createPostResult', data);
	} catch (e) {
		sendToUI('phone:fotogram:createPostResult', { success: false, message: 'Failed to create post' });
	}
});

mp.events.add('phone:fotogram:toggleLike', async (postId: number) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:toggleLike', postId);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:likeResult', { postId, ...data });
	} catch (e) {
		sendToUI('phone:fotogram:likeResult', { postId, success: false });
	}
});

mp.events.add('phone:fotogram:addComment', async (postId: number, text: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:addComment', postId, text);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:commentResult', { postId, ...data });
	} catch (e) {
		sendToUI('phone:fotogram:commentResult', { postId, success: false, message: 'Failed to comment' });
	}
});

mp.events.add('phone:fotogram:getComments', async (postId: number) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:getComments', postId);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:comments', { postId, ...data });
	} catch (e) {
		sendToUI('phone:fotogram:comments', { postId, success: false, comments: [] });
	}
});

mp.events.add('phone:fotogram:getProfile', async (ownerId?: number) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:getProfile', ownerId);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:profile', data);
	} catch (e) {
		sendToUI('phone:fotogram:profile', { success: false });
	}
});

mp.events.add('phone:fotogram:getProfileByUsername', async (username: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:getProfileByUsername', username);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:profile', data);
	} catch (e) {
		sendToUI('phone:fotogram:profile', { success: false });
	}
});

mp.events.add('phone:fotogram:getAccount', async () => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:getAccount');
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:account', data);
	} catch (e) {
		sendToUI('phone:fotogram:account', { success: false, requiresAccount: true });
	}
});

mp.events.add('phone:fotogram:createAccount', async (payloadJson: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:createAccount', payloadJson);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:createAccountResult', data);
	} catch (e) {
		sendToUI('phone:fotogram:createAccountResult', { success: false, message: 'Failed to create account' });
	}
});

mp.events.add('phone:fotogram:toggleFollow', async (ownerId: number) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:toggleFollow', ownerId);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:followResult', data);
	} catch (e) {
		sendToUI('phone:fotogram:followResult', { success: false, ownerId });
	}
});

mp.events.add('phone:fotogram:searchProfiles', async (query: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:searchProfiles', query);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:searchResults', data);
	} catch (e) {
		sendToUI('phone:fotogram:searchResults', { success: false, results: [] });
	}
});

mp.events.add('phone:fotogram:getPost', async (postId: number) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:getPost', postId);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:post', data);
	} catch (e) {
		sendToUI('phone:fotogram:post', { success: false, postId });
	}
});

mp.events.add('phone:fotogram:updateProfile', async (payloadJson: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:updateProfile', payloadJson);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:updateProfileResult', data);
	} catch (e) {
		sendToUI('phone:fotogram:updateProfileResult', { success: false });
	}
});

mp.events.add('phone:fotogram:addStory', async (payloadJson: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:addStory', payloadJson);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:addStoryResult', data);
	} catch (e) {
		sendToUI('phone:fotogram:addStoryResult', { success: false });
	}
});

mp.events.add('phone:fotogram:viewStory', async (storyId: number) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:viewStory', storyId);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:viewStoryResult', data);
	} catch (e) {
		sendToUI('phone:fotogram:viewStoryResult', { success: false });
	}
});

mp.events.add('phone:fotogram:getStoryViewers', async (storyId: number) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:getStoryViewers', storyId);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:storyViewers', data);
	} catch (e) {
		sendToUI('phone:fotogram:storyViewers', { success: false, viewers: [] });
	}
});

mp.events.add('phone:fotogram:reactStory', async (storyId: number, reaction: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:reactStory', storyId, reaction);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:reactStoryResult', data);
	} catch (e) {
		sendToUI('phone:fotogram:reactStoryResult', { success: false });
	}
});

mp.events.add('phone:fotogram:replyStory', async (storyId: number, text: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:replyStory', storyId, text);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:replyStoryResult', data);
	} catch (e) {
		sendToUI('phone:fotogram:replyStoryResult', { success: false });
	}
});

mp.events.add('phone:fotogram:getExplore', async () => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:getExplore');
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:explore', data);
	} catch (e) {
		sendToUI('phone:fotogram:explore', { success: false, posts: [] });
	}
});

mp.events.add('phone:fotogram:deleteStory', async (storyId: number) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:deleteStory', storyId);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:deleteStoryResult', data);
	} catch (e) {
		sendToUI('phone:fotogram:deleteStoryResult', { success: false });
	}
});

mp.events.add('phone:fotogram:editPost', async (postId: number, caption: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:editPost', postId, caption);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:editPostResult', data);
	} catch (e) {
		sendToUI('phone:fotogram:editPostResult', { success: false });
	}
});

mp.events.add('phone:fotogram:deletePost', async (postId: number) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:deletePost', postId);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:deletePostResult', data);
	} catch (e) {
		sendToUI('phone:fotogram:deletePostResult', { success: false });
	}
});

mp.events.add('phone:fotogram:getDmThreads', async () => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:getDmThreads');
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:dmThreads', data);
	} catch (e) {
		sendToUI('phone:fotogram:dmThreads', { success: false, threads: [] });
	}
});

mp.events.add('phone:fotogram:getDmMessages', async (threadId: number) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:getDmMessages', threadId);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:dmMessages', data);
	} catch (e) {
		sendToUI('phone:fotogram:dmMessages', { success: false, messages: [] });
	}
});

mp.events.add('phone:fotogram:getDmThread', async (targetOwnerId: number) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:getDmThread', targetOwnerId);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:dmThread', data);
	} catch (e) {
		sendToUI('phone:fotogram:dmThread', { success: false });
	}
});

mp.events.add('phone:fotogram:sendDmMessage', async (targetOwnerId: number, text: string) => {
	try {
		const result = await mp.events.callRemoteProc('phone:fotogram:sendDmMessage', targetOwnerId, text);
		const data = typeof result === 'string' ? JSON.parse(result) : result;
		sendToUI('phone:fotogram:dmSendResult', data);
	} catch (e) {
		sendToUI('phone:fotogram:dmSendResult', { success: false });
	}
});

mp.events.add('phone:fotogram:dmNew', (payload: string) => {
	try {
		const data = JSON.parse(payload || '{}');
		sendToUI('phone:fotogram:dmNew', { success: true, message: data });
	} catch (e) {
		sendToUI('phone:fotogram:dmNew', { success: false });
	}
});

mp.events.add('phone:fotogram:getLocation', () => {
	try {
		const pos = mp.players.local.position;
		const streetData = mp.game.pathfind.getStreetNameAtCoord(pos.x, pos.y, pos.z);
		const streetHash = Array.isArray(streetData) ? streetData[0] : (streetData?.streetName ?? streetData);
		const streetName = streetHash ? mp.game.ui.getStreetNameFromHashKey(streetHash) : '';
		sendToUI('phone:fotogram:location', { success: true, location: streetName || '' });
	} catch (e) {
		sendToUI('phone:fotogram:location', { success: false, location: '' });
	}
});
