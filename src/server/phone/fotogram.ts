import { Core } from '../core';
import { Op } from 'sequelize';
import { FotoProfile } from '../database/models/FotoProfile';
import { FotoPost } from '../database/models/FotoPost';
import { FotoLike } from '../database/models/FotoLike';
import { FotoComment } from '../database/models/FotoComment';
import { FotoStory } from '../database/models/FotoStory';
import { FotoStoryView } from '../database/models/FotoStoryView';
import { FotoFollow } from '../database/models/FotoFollow';
import { FotoDmThread } from '../database/models/FotoDmThread';
import { FotoDmMessage } from '../database/models/FotoDmMessage';

const normalizeUsername = (value: string) => (value || '').trim().toLowerCase();

const isValidUsername = (value: string) => {
	if (!value) return false;
	if (value.length < 3 || value.length > 16) return false;
	return /^[a-z0-9._]+$/.test(value);
};

const isValidDisplayName = (value: string) => {
	if (!value) return false;
	const trimmed = value.trim();
	return trimmed.length >= 2 && trimmed.length <= 24;
};

const getAccountProfile = async (ownerId: number) => {
	return FotoProfile.findOne({ where: { ownerId } });
};

const requireAccountProfile = async (player: PlayerMp) => {
	const data = await Core.GetPlayerData(player);
	if (!data) return { ok: false, error: 'Player not found' } as const;
	const profile = await getAccountProfile(data.id);
	if (!profile || !profile.username) return { ok: false, error: 'Account not created', requiresAccount: true } as const;
	return { ok: true, data, profile } as const;
};

const sanitizeMedia = (media: any[]) => {
	const safe = (media || []).filter(item => {
		if (!item || !item.mediaUrl || !item.mediaId) return false;
		return item.mediaUrl.startsWith('/phonephotos/') || item.mediaUrl.startsWith('/phonevideos/');
	});
	return safe;
};

const getProfileMap = async (ownerIds: number[]) => {
	if (!ownerIds.length) return new Map<number, FotoProfile>();
	const profiles = await FotoProfile.findAll({ where: { ownerId: { [Op.in]: ownerIds } } });
	const map = new Map<number, FotoProfile>();
	profiles.forEach(p => map.set(p.ownerId, p));
	return map;
};

const getLikeData = async (postIds: number[], currentOwnerId: number) => {
	if (!postIds.length) return { counts: new Map<number, number>(), liked: new Set<number>() };
	const likes = await FotoLike.findAll({ where: { postId: { [Op.in]: postIds } } });
	const counts = new Map<number, number>();
	const liked = new Set<number>();
	likes.forEach(like => {
		counts.set(like.postId, (counts.get(like.postId) || 0) + 1);
		if (like.ownerId === currentOwnerId) liked.add(like.postId);
	});
	return { counts, liked };
};

const getCommentCounts = async (postIds: number[]) => {
	if (!postIds.length) return new Map<number, number>();
	const comments = await FotoComment.findAll({ where: { postId: { [Op.in]: postIds } } });
	const counts = new Map<number, number>();
	comments.forEach(comment => {
		counts.set(comment.postId, (counts.get(comment.postId) || 0) + 1);
	});
	return counts;
};

const getFollowStats = async (ownerId: number) => {
	const [followers, following] = await Promise.all([
		FotoFollow.count({ where: { followeeId: ownerId } }),
		FotoFollow.count({ where: { followerId: ownerId } }),
	]);
	return { followers, following };
};

const toThreadKey = (a: number, b: number) => {
	const low = Math.min(a, b);
	const high = Math.max(a, b);
	return { low, high };
};

const getOrCreateThread = async (ownerId: number, targetOwnerId: number) => {
	const { low, high } = toThreadKey(ownerId, targetOwnerId);
	const [thread] = await FotoDmThread.findOrCreate({
		where: { participantA: low, participantB: high },
		defaults: { participantA: low, participantB: high },
	});
	return thread;
};

const isFollowing = async (followerId: number, followeeId: number) => {
	if (!followerId || !followeeId) return false;
	const existing = await FotoFollow.findOne({ where: { followerId, followeeId } });
	return !!existing;
};

const extractMentions = (text: string) => {
	if (!text) return [] as string[];
	const matches = text.match(/@([a-z0-9._]{3,16})/gi) || [];
	return [...new Set(matches.map(m => m.slice(1).toLowerCase()))];
};

const notifyMentionedUsers = async (authorId: number, authorName: string, text: string, context: string) => {
	const usernames = extractMentions(text);
	if (!usernames.length) return;
	const profiles = await FotoProfile.findAll({ where: { username: { [Op.in]: usernames } } });
	profiles.forEach(profile => {
		if (profile.ownerId === authorId) return;
		const player = Core.GetPlayerById(profile.ownerId);
		if (player && mp.players.exists(player)) {
			player.call('phone:spawnNotification', [
				'fotogram',
				'Mentioned you',
				`${authorName} mentioned you in a ${context}`,
			]);
		}
	});
};

const sendDmToUser = async (senderId: number, targetOwnerId: number, text: string, meta?: any) => {
	const thread = await getOrCreateThread(senderId, targetOwnerId);
	const message = await FotoDmMessage.create({ threadId: thread.id, senderId, text, meta: meta || null });
	thread.lastMessage = text;
	thread.lastMessageAt = message.createdAt;
	await thread.save();

	const payload = {
		id: message.id,
		threadId: thread.id,
		senderId,
		text: message.text,
		createdAt: message.createdAt,
		ownerId: targetOwnerId,
		meta: message.meta || null,
	};

	const receiver = Core.GetPlayerById(targetOwnerId);
	if (receiver && mp.players.exists(receiver)) {
		receiver.call('phone:fotogram:dmNew', [JSON.stringify(payload)]);
	}

	return payload;
};

mp.events.addProc('phone:fotogram:getFeed', async (player: PlayerMp) => {
	const data = await Core.GetPlayerData(player);
	if (!data) return JSON.stringify({ success: false, feed: [] });
	const ownerId = data.id;

	const posts = await FotoPost.findAll({ order: [['createdAt', 'DESC']], limit: 50 });
	const postIds = posts.map(p => p.id);
	const ownerIds = [...new Set(posts.map(p => p.ownerId))];

	const profileMap = await getProfileMap(ownerIds);
	const likeData = await getLikeData(postIds, ownerId);
	const commentCounts = await getCommentCounts(postIds);

	const feed = posts.map(post => {
		const profile = profileMap.get(post.ownerId);
		return {
			id: post.id,
			ownerId: post.ownerId,
			caption: post.caption || '',
			mediaIds: post.mediaIds,
			mediaUrls: post.mediaUrls,
			mediaTypes: post.mediaTypes,
			createdAt: post.createdAt,
			author: {
				displayName: profile?.displayName || 'User',
				username: profile?.username || null,
				avatarUrl: profile?.avatarUrl || null,
				verified: !!profile?.verified,
				bio: profile?.bio || '',
			},
			likeCount: likeData.counts.get(post.id) || 0,
			commentCount: commentCounts.get(post.id) || 0,
			liked: likeData.liked.has(post.id),
		};
	});

	return JSON.stringify({ success: true, feed });
});

mp.events.addProc('phone:fotogram:getStories', async (_player: PlayerMp) => {
	const now = new Date();
	const stories = await FotoStory.findAll({ where: { expiresAt: { [Op.gt]: now } }, order: [['createdAt', 'DESC']] });
	const ownerIds = [...new Set(stories.map(s => s.ownerId))];
	const profileMap = await getProfileMap(ownerIds);

	const payload = stories.map(story => {
		const profile = profileMap.get(story.ownerId);
		return {
			id: story.id,
			ownerId: story.ownerId,
			mediaId: story.mediaId,
			mediaUrl: story.mediaUrl,
			createdAt: story.createdAt,
			expiresAt: story.expiresAt,
			author: {
				displayName: profile?.displayName || 'User',
				username: profile?.username || null,
				avatarUrl: profile?.avatarUrl || null,
				verified: !!profile?.verified,
			},
			text: story.text || null,
			showClock: !!story.showClock,
			location: story.location || null,
		};
	});

	return JSON.stringify({ success: true, stories: payload });
});

mp.events.addProc('phone:fotogram:createPost', async (player: PlayerMp, payloadJson: string) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount });
	const ownerId = account.data.id;

	const payload = JSON.parse(payloadJson || '{}');
	const caption = payload.caption || '';
	const media = sanitizeMedia(payload.media || []);
	if (!media.length) return JSON.stringify({ success: false, message: 'No media selected' });

	const post = await FotoPost.create({
		ownerId,
		caption,
		mediaIds: media.map(m => m.mediaId),
		mediaUrls: media.map(m => m.mediaUrl),
		mediaTypes: media.map(m => m.mediaType || 'photo'),
	});

	await notifyMentionedUsers(ownerId, account.profile.displayName, caption, 'post');

	return JSON.stringify({ success: true, postId: post.id });
});

mp.events.addProc('phone:fotogram:toggleLike', async (player: PlayerMp, postId: number) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount });
	const ownerId = account.data.id;

	const existing = await FotoLike.findOne({ where: { postId, ownerId } });
	if (existing) {
		await existing.destroy();
	} else {
		await FotoLike.create({ postId, ownerId });
	}

	const likeCount = await FotoLike.count({ where: { postId } });
	return JSON.stringify({ success: true, liked: !existing, likeCount });
});

mp.events.addProc('phone:fotogram:addComment', async (player: PlayerMp, postId: number, text: string) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount });
	if (!text || !text.trim()) return JSON.stringify({ success: false, message: 'Comment empty' });
	const ownerId = account.data.id;
	const profile = account.profile;

	const comment = await FotoComment.create({ postId, ownerId, text: text.trim() });
	await notifyMentionedUsers(ownerId, profile.displayName, text.trim(), 'comment');
	return JSON.stringify({
		success: true,
		comment: {
			id: comment.id,
			postId: comment.postId,
			ownerId: comment.ownerId,
			text: comment.text,
			createdAt: comment.createdAt,
			ownerName: profile.displayName,
		},
	});
});

mp.events.addProc('phone:fotogram:getComments', async (_player: PlayerMp, postId: number) => {
	const comments = await FotoComment.findAll({ where: { postId }, order: [['createdAt', 'ASC']] });
	const ownerIds = [...new Set(comments.map(c => c.ownerId))];
	const profileMap = await getProfileMap(ownerIds);
	return JSON.stringify({
		success: true,
		comments: comments.map(c => ({
			id: c.id,
			postId: c.postId,
			ownerId: c.ownerId,
			text: c.text,
			createdAt: c.createdAt,
			ownerName: profileMap.get(c.ownerId)?.displayName || 'User',
		})),
	});
});

mp.events.addProc('phone:fotogram:getProfile', async (player: PlayerMp, ownerId?: number) => {
	const data = await Core.GetPlayerData(player);
	if (!data) return JSON.stringify({ success: false });
	const resolvedOwnerId = ownerId || data.id;
	const profile = await FotoProfile.findOne({ where: { ownerId: resolvedOwnerId } });
	if (!profile || (resolvedOwnerId === data.id && !profile.username)) {
		if (resolvedOwnerId === data.id) {
			return JSON.stringify({ success: false, requiresAccount: true });
		}
		return JSON.stringify({ success: false });
	}
	const followStats = await getFollowStats(resolvedOwnerId);
	const following = await isFollowing(data.id, resolvedOwnerId);

	const posts = await FotoPost.findAll({ where: { ownerId: resolvedOwnerId }, order: [['createdAt', 'DESC']] });
	return JSON.stringify({
		success: true,
		profile: {
			ownerId: resolvedOwnerId,
			username: profile.username,
			displayName: profile.displayName,
			verified: !!profile.verified,
			muteDms: resolvedOwnerId === data.id ? !!profile.muteDms : undefined,
			bio: profile.bio || '',
			avatarUrl: profile.avatarUrl || null,
			avatarMediaId: profile.avatarMediaId || null,
			followers: followStats.followers,
			following: followStats.following,
			isFollowing: resolvedOwnerId === data.id ? false : following,
			posts: posts.map(p => ({
				id: p.id,
				mediaUrls: p.mediaUrls,
				mediaTypes: p.mediaTypes,
				createdAt: p.createdAt,
			})),
		},
	});
});

mp.events.addProc('phone:fotogram:getProfileByUsername', async (player: PlayerMp, username: string) => {
	const data = await Core.GetPlayerData(player);
	if (!data) return JSON.stringify({ success: false });
	const handle = (username || '').trim().toLowerCase();
	if (!handle) return JSON.stringify({ success: false });

	const profile = await FotoProfile.findOne({ where: { username: handle } });
	if (!profile || !profile.username) return JSON.stringify({ success: false });

	const followStats = await getFollowStats(profile.ownerId);
	const following = await isFollowing(data.id, profile.ownerId);
	const posts = await FotoPost.findAll({ where: { ownerId: profile.ownerId }, order: [['createdAt', 'DESC']] });

	return JSON.stringify({
		success: true,
		profile: {
			ownerId: profile.ownerId,
			username: profile.username,
			displayName: profile.displayName,
			verified: !!profile.verified,
			bio: profile.bio || '',
			avatarUrl: profile.avatarUrl || null,
			avatarMediaId: profile.avatarMediaId || null,
			followers: followStats.followers,
			following: followStats.following,
			isFollowing: profile.ownerId === data.id ? false : following,
			posts: posts.map(p => ({
				id: p.id,
				mediaUrls: p.mediaUrls,
				mediaTypes: p.mediaTypes,
				createdAt: p.createdAt,
			})),
		},
	});
});

mp.events.addProc('phone:fotogram:toggleFollow', async (player: PlayerMp, targetOwnerId: number) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount });
	if (!targetOwnerId || targetOwnerId === account.data.id) return JSON.stringify({ success: false, message: 'Invalid target' });

	const existing = await FotoFollow.findOne({ where: { followerId: account.data.id, followeeId: targetOwnerId } });
	if (existing) {
		await existing.destroy();
	} else {
		await FotoFollow.create({ followerId: account.data.id, followeeId: targetOwnerId });
	}

	const followStats = await getFollowStats(targetOwnerId);
	return JSON.stringify({
		success: true,
		isFollowing: !existing,
		followers: followStats.followers,
		following: followStats.following,
		ownerId: targetOwnerId,
	});
});

mp.events.addProc('phone:fotogram:searchProfiles', async (player: PlayerMp, query: string) => {
	const data = await Core.GetPlayerData(player);
	if (!data) return JSON.stringify({ success: false, results: [] });
	const q = (query || '').trim();
	if (!q) return JSON.stringify({ success: true, results: [] });

	const profiles = await FotoProfile.findAll({
		where: {
			[Op.or]: [
				{ displayName: { [Op.iLike]: `%${q}%` } },
				{ username: { [Op.iLike]: `%${q}%` } },
			],
		},
		limit: 20,
		order: [['displayName', 'ASC']],
	});

	const results = await Promise.all(profiles.map(async (profile) => {
		const following = await isFollowing(data.id, profile.ownerId);
		return {
			ownerId: profile.ownerId,
			username: profile.username,
			displayName: profile.displayName,
			verified: !!profile.verified,
			bio: profile.bio || '',
			avatarUrl: profile.avatarUrl || null,
			isFollowing: following,
		};
	}));

	return JSON.stringify({ success: true, results });
});

mp.events.addProc('phone:fotogram:getPost', async (player: PlayerMp, postId: number) => {
	const data = await Core.GetPlayerData(player);
	if (!data) return JSON.stringify({ success: false });

	const post = await FotoPost.findOne({ where: { id: postId } });
	if (!post) return JSON.stringify({ success: false });

	const profile = await FotoProfile.findOne({ where: { ownerId: post.ownerId } });
	const likeCount = await FotoLike.count({ where: { postId } });
	const commentCount = await FotoComment.count({ where: { postId } });
	const liked = !!(await FotoLike.findOne({ where: { postId, ownerId: data.id } }));

	return JSON.stringify({
		success: true,
		post: {
			id: post.id,
			ownerId: post.ownerId,
			caption: post.caption || '',
			mediaUrls: post.mediaUrls,
			mediaTypes: post.mediaTypes,
			createdAt: post.createdAt,
			author: {
				displayName: profile?.displayName || 'User',
				username: profile?.username || null,
				avatarUrl: profile?.avatarUrl || null,
				verified: !!profile?.verified,
			},
			likeCount,
			commentCount,
			liked,
		},
	});
});

mp.events.addProc('phone:fotogram:getAccount', async (player: PlayerMp) => {
	const data = await Core.GetPlayerData(player);
	if (!data) return JSON.stringify({ success: false, requiresAccount: true });
	const profile = await getAccountProfile(data.id);
	if (!profile || !profile.username) return JSON.stringify({ success: false, requiresAccount: true });

	return JSON.stringify({
		success: true,
		account: {
			ownerId: profile.ownerId,
			username: profile.username,
			displayName: profile.displayName,
			verified: !!profile.verified,
			muteDms: !!profile.muteDms,
			bio: profile.bio || '',
			avatarUrl: profile.avatarUrl || null,
			avatarMediaId: profile.avatarMediaId || null,
		},
	});
});

mp.events.addProc('phone:fotogram:createAccount', async (player: PlayerMp, payloadJson: string) => {
	const data = await Core.GetPlayerData(player);
	if (!data) return JSON.stringify({ success: false, message: 'Player not found' });
	const existing = await getAccountProfile(data.id);
	if (existing && existing.username) return JSON.stringify({ success: false, message: 'Account already exists' });

	const payload = JSON.parse(payloadJson || '{}');
	const displayName = (payload.displayName || '').trim();
	const usernameRaw = normalizeUsername(payload.username || '');
	const avatar = payload.avatar;

	if (!isValidDisplayName(displayName)) {
		return JSON.stringify({ success: false, message: 'Display name must be 2-24 characters' });
	}
	if (!isValidUsername(usernameRaw)) {
		return JSON.stringify({ success: false, message: 'Username must be 3-16 characters (a-z, 0-9, . or _)' });
	}

	const usernameTaken = await FotoProfile.findOne({ where: { username: usernameRaw } });
	if (usernameTaken) return JSON.stringify({ success: false, message: 'Username already taken' });

	const profile = existing || (await FotoProfile.create({
		ownerId: data.id,
		username: usernameRaw,
		displayName,
		bio: '',
		avatarMediaId: null,
		avatarUrl: null,
		verified: false,
		muteDms: false,
	}));

	profile.username = usernameRaw;
	profile.displayName = displayName;
	await profile.save();

	if (avatar && avatar.mediaId && avatar.mediaUrl && avatar.mediaUrl.startsWith('/phonephotos/')) {
		profile.avatarMediaId = avatar.mediaId;
		profile.avatarUrl = avatar.mediaUrl;
		await profile.save();
	}

	return JSON.stringify({
		success: true,
		account: {
			ownerId: profile.ownerId,
			username: profile.username,
			displayName: profile.displayName,
			verified: !!profile.verified,
			muteDms: !!profile.muteDms,
			bio: profile.bio || '',
			avatarUrl: profile.avatarUrl || null,
			avatarMediaId: profile.avatarMediaId || null,
		},
	});
});

mp.events.addProc('phone:fotogram:updateProfile', async (player: PlayerMp, payloadJson: string) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount });
	const ownerId = account.data.id;
	const payload = JSON.parse(payloadJson || '{}');
	const profile = account.profile;
	const avatar = payload.avatar;
	const requestedDisplayName = typeof payload.displayName === 'string'
		? payload.displayName.trim()
		: profile.displayName;
	const bio = typeof payload.bio === 'string' ? payload.bio : profile.bio;
	const muteDms = typeof payload.muteDms === 'boolean' ? payload.muteDms : profile.muteDms;
	const requestedUsername = typeof payload.username === 'string'
		? normalizeUsername(String(payload.username).replace(/^@+/, ''))
		: profile.username;

	if (!isValidDisplayName(requestedDisplayName)) {
		return JSON.stringify({ success: false, message: 'Nickname must be 2-24 characters' });
	}

	if (!isValidUsername(requestedUsername)) {
		return JSON.stringify({ success: false, message: 'Username must be 3-16 characters (a-z, 0-9, . or _)' });
	}

	if (requestedUsername !== profile.username) {
		const taken = await FotoProfile.findOne({ where: { username: requestedUsername, ownerId: { [Op.ne]: ownerId } } });
		if (taken) {
			return JSON.stringify({ success: false, message: 'Username already taken' });
		}
	}

	if (avatar && avatar.mediaId && avatar.mediaUrl) {
		if (avatar.mediaUrl.startsWith('/phonephotos/')) {
			profile.avatarMediaId = avatar.mediaId;
			profile.avatarUrl = avatar.mediaUrl;
		}
	}
	profile.displayName = requestedDisplayName;
	profile.username = requestedUsername;
	profile.bio = bio;
	profile.muteDms = muteDms;
	await profile.save();

	return JSON.stringify({
		success: true,
		profile: {
			ownerId,
			username: profile.username,
			displayName: profile.displayName,
			verified: !!profile.verified,
			muteDms: !!profile.muteDms,
			bio: profile.bio || '',
			avatarUrl: profile.avatarUrl || null,
			avatarMediaId: profile.avatarMediaId || null,
		},
	});
});

mp.events.addProc('phone:fotogram:addStory', async (player: PlayerMp, payloadJson: string) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount });
	const ownerId = account.data.id;

	const payload = JSON.parse(payloadJson || '{}');
	const media = payload.media;
	if (!media || !media.mediaId || !media.mediaUrl) return JSON.stringify({ success: false, message: 'Invalid media' });
	if (!media.mediaUrl.startsWith('/phonephotos/')) return JSON.stringify({ success: false, message: 'Stories require photos' });

	const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
	const story = await FotoStory.create({
		ownerId,
		mediaId: media.mediaId,
		mediaUrl: media.mediaUrl,
		text: typeof payload.text === 'string' ? payload.text.trim() : null,
		showClock: !!payload.showClock,
		location: typeof payload.location === 'string' ? payload.location.trim() : null,
		expiresAt,
	});

	return JSON.stringify({ success: true, storyId: story.id });
});

mp.events.addProc('phone:fotogram:deleteStory', async (player: PlayerMp, storyId: number) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount });
	if (!storyId) return JSON.stringify({ success: false, message: 'Invalid story' });

	const story = await FotoStory.findOne({ where: { id: storyId, ownerId: account.data.id } });
	if (!story) return JSON.stringify({ success: false, message: 'Story not found' });
	await story.destroy();
	return JSON.stringify({ success: true, storyId });
});

mp.events.addProc('phone:fotogram:viewStory', async (player: PlayerMp, storyId: number) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false });
	if (!storyId) return JSON.stringify({ success: false });
	try {
		await FotoStoryView.findOrCreate({
			where: { storyId, viewerId: account.data.id },
			defaults: { storyId, viewerId: account.data.id },
		});
	} catch (e) {
		// ignore unique constraint races
	}
	return JSON.stringify({ success: true });
});

mp.events.addProc('phone:fotogram:getStoryViewers', async (player: PlayerMp, storyId: number) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, viewers: [] });
	if (!storyId) return JSON.stringify({ success: false, viewers: [] });
	const story = await FotoStory.findOne({ where: { id: storyId, ownerId: account.data.id } });
	if (!story) return JSON.stringify({ success: false, viewers: [] });

	const views = await FotoStoryView.findAll({ where: { storyId }, order: [['createdAt', 'DESC']] });
	const viewerIds = views.map(v => v.viewerId);
	const profileMap = await getProfileMap(viewerIds);

	return JSON.stringify({
		success: true,
		viewers: views.map(v => {
			const profile = profileMap.get(v.viewerId);
			return {
				ownerId: v.viewerId,
				displayName: profile?.displayName || 'User',
				username: profile?.username || null,
				avatarUrl: profile?.avatarUrl || null,
				verified: !!profile?.verified,
				viewedAt: v.createdAt,
			};
		}),
	});
});

mp.events.addProc('phone:fotogram:reactStory', async (player: PlayerMp, storyId: number, reaction: string) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount });
	if (!storyId) return JSON.stringify({ success: false, message: 'Invalid story' });
	const story = await FotoStory.findOne({ where: { id: storyId } });
	if (!story) return JSON.stringify({ success: false, message: 'Story not found' });
	if (story.ownerId === account.data.id) return JSON.stringify({ success: false, message: 'Invalid target' });
	const emoji = (reaction || '').trim().slice(0, 4) || '❤️';
	const text = `${account.profile.displayName} reacted ${emoji} to your story`;
	await sendDmToUser(account.data.id, story.ownerId, text);
	return JSON.stringify({ success: true });
});

mp.events.addProc('phone:fotogram:replyStory', async (player: PlayerMp, storyId: number, messageText: string) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount });
	if (!storyId) return JSON.stringify({ success: false, message: 'Invalid story' });
	const story = await FotoStory.findOne({ where: { id: storyId } });
	if (!story) return JSON.stringify({ success: false, message: 'Story not found' });
	if (story.ownerId === account.data.id) return JSON.stringify({ success: false, message: 'Invalid target' });
	const cleanText = (messageText || '').trim();
	if (!cleanText) return JSON.stringify({ success: false, message: 'Message empty' });
	const authorProfile = await FotoProfile.findOne({ where: { ownerId: story.ownerId } });
	const meta = {
		storyId: story.id,
		storyMediaUrl: story.mediaUrl,
		storyOwnerId: story.ownerId,
		storyCreatedAt: story.createdAt,
		storyAuthor: {
			displayName: authorProfile?.displayName || 'User',
			avatarUrl: authorProfile?.avatarUrl || null,
			verified: !!authorProfile?.verified,
		},
	};
	const text = `Reply to your story: ${cleanText}`;
	await sendDmToUser(account.data.id, story.ownerId, text, meta);
	return JSON.stringify({ success: true });
});

mp.events.addProc('phone:fotogram:editPost', async (player: PlayerMp, postId: number, caption: string) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount });
	if (!postId) return JSON.stringify({ success: false, message: 'Invalid post' });

	const post = await FotoPost.findOne({ where: { id: postId, ownerId: account.data.id } });
	if (!post) return JSON.stringify({ success: false, message: 'Post not found' });
	post.caption = typeof caption === 'string' ? caption.trim() : '';
	await post.save();
	await notifyMentionedUsers(account.data.id, account.profile.displayName, post.caption || '', 'post');
	return JSON.stringify({ success: true, postId: post.id, caption: post.caption || '' });
});

mp.events.addProc('phone:fotogram:deletePost', async (player: PlayerMp, postId: number) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount });
	if (!postId) return JSON.stringify({ success: false, message: 'Invalid post' });

	const post = await FotoPost.findOne({ where: { id: postId, ownerId: account.data.id } });
	if (!post) return JSON.stringify({ success: false, message: 'Post not found' });
	await FotoLike.destroy({ where: { postId } });
	await FotoComment.destroy({ where: { postId } });
	await post.destroy();
	return JSON.stringify({ success: true, postId });
});

mp.events.addProc('phone:fotogram:getDmThreads', async (player: PlayerMp) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount, threads: [] });
	const ownerId = account.data.id;

	const threads = await FotoDmThread.findAll({
		where: {
			[Op.or]: [
				{ participantA: ownerId },
				{ participantB: ownerId },
			],
		},
		order: [['lastMessageAt', 'DESC']],
	});

	const otherIds = threads.map(t => (t.participantA === ownerId ? t.participantB : t.participantA));
	const profileMap = await getProfileMap(otherIds);

	return JSON.stringify({
		success: true,
		threads: threads.map(t => {
			const otherId = t.participantA === ownerId ? t.participantB : t.participantA;
			const profile = profileMap.get(otherId);
			return {
				threadId: t.id,
				ownerId: otherId,
				displayName: profile?.displayName || 'User',
				username: profile?.username || null,
				avatarUrl: profile?.avatarUrl || null,
				verified: !!profile?.verified,
				lastMessage: t.lastMessage || '',
				lastMessageAt: t.lastMessageAt || t.updatedAt,
			};
		}),
	});
});

mp.events.addProc('phone:fotogram:getDmMessages', async (player: PlayerMp, threadId: number) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount, messages: [] });
	if (!threadId) return JSON.stringify({ success: false, message: 'Invalid thread', messages: [] });

	const thread = await FotoDmThread.findOne({ where: { id: threadId } });
	if (!thread) return JSON.stringify({ success: false, message: 'Thread not found', messages: [] });
	if (thread.participantA !== account.data.id && thread.participantB !== account.data.id) {
		return JSON.stringify({ success: false, message: 'Not allowed', messages: [] });
	}

	const messages = await FotoDmMessage.findAll({ where: { threadId }, order: [['createdAt', 'ASC']], limit: 200 });
	return JSON.stringify({
		success: true,
		threadId,
		messages: messages.map(m => ({
			id: m.id,
			threadId: m.threadId,
			senderId: m.senderId,
			text: m.text,
			meta: m.meta || null,
			createdAt: m.createdAt,
		})),
	});
});

mp.events.addProc('phone:fotogram:getDmThread', async (player: PlayerMp, targetOwnerId: number) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount });
	if (!targetOwnerId || targetOwnerId === account.data.id) return JSON.stringify({ success: false, message: 'Invalid target' });

	const thread = await getOrCreateThread(account.data.id, targetOwnerId);
	const profile = await FotoProfile.findOne({ where: { ownerId: targetOwnerId } });
	return JSON.stringify({
		success: true,
		thread: {
			threadId: thread.id,
			ownerId: targetOwnerId,
			displayName: profile?.displayName || 'User',
			username: profile?.username || null,
			avatarUrl: profile?.avatarUrl || null,
			verified: !!profile?.verified,
			lastMessage: thread.lastMessage || '',
			lastMessageAt: thread.lastMessageAt || thread.updatedAt,
		},
	});
});

mp.events.addProc('phone:fotogram:sendDmMessage', async (player: PlayerMp, targetOwnerId: number, text: string) => {
	const account = await requireAccountProfile(player);
	if (!account.ok) return JSON.stringify({ success: false, message: account.error, requiresAccount: !!account.requiresAccount });
	const ownerId = account.data.id;
	if (!targetOwnerId || targetOwnerId === ownerId) return JSON.stringify({ success: false, message: 'Invalid target' });
	const cleanText = (text || '').trim();
	if (!cleanText) return JSON.stringify({ success: false, message: 'Message empty' });

	const payload = await sendDmToUser(ownerId, targetOwnerId, cleanText);
	return JSON.stringify({ success: true, message: payload });
});

mp.events.addProc('phone:fotogram:getExplore', async (player: PlayerMp) => {
	const data = await Core.GetPlayerData(player);
	if (!data) return JSON.stringify({ success: false, posts: [] });
	const posts = await FotoPost.findAll({ order: [['createdAt', 'DESC']], limit: 60 });
	const ownerIds = [...new Set(posts.map(p => p.ownerId))];
	const profileMap = await getProfileMap(ownerIds);
	return JSON.stringify({
		success: true,
		posts: posts.map(p => {
			const profile = profileMap.get(p.ownerId);
			return {
				id: p.id,
				ownerId: p.ownerId,
				mediaUrls: p.mediaUrls,
				mediaTypes: p.mediaTypes,
				createdAt: p.createdAt,
				author: {
					displayName: profile?.displayName || 'User',
					username: profile?.username || null,
					avatarUrl: profile?.avatarUrl || null,
					verified: !!profile?.verified,
				},
			};
		}),
	});
});

const cleanupStories = async () => {
	const now = new Date();
	await FotoStory.destroy({ where: { expiresAt: { [Op.lte]: now } } });
};

setInterval(cleanupStories, 60 * 60 * 1000);

cleanupStories();
