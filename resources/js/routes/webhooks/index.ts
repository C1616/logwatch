import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Api\GithubWebhookController::__invoke
 * @see app/Http/Controllers/Api/GithubWebhookController.php:26
 * @route '/api/webhooks/github'
 */
export const github = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: github.url(options),
    method: 'post',
})

github.definition = {
    methods: ["post"],
    url: '/api/webhooks/github',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\GithubWebhookController::__invoke
 * @see app/Http/Controllers/Api/GithubWebhookController.php:26
 * @route '/api/webhooks/github'
 */
github.url = (options?: RouteQueryOptions) => {
    return github.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GithubWebhookController::__invoke
 * @see app/Http/Controllers/Api/GithubWebhookController.php:26
 * @route '/api/webhooks/github'
 */
github.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: github.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\GithubWebhookController::__invoke
 * @see app/Http/Controllers/Api/GithubWebhookController.php:26
 * @route '/api/webhooks/github'
 */
    const githubForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: github.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\GithubWebhookController::__invoke
 * @see app/Http/Controllers/Api/GithubWebhookController.php:26
 * @route '/api/webhooks/github'
 */
        githubForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: github.url(options),
            method: 'post',
        })
    
    github.form = githubForm
/**
* @see \App\Http\Controllers\Api\GitlabWebhookController::__invoke
 * @see app/Http/Controllers/Api/GitlabWebhookController.php:25
 * @route '/api/webhooks/gitlab'
 */
export const gitlab = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: gitlab.url(options),
    method: 'post',
})

gitlab.definition = {
    methods: ["post"],
    url: '/api/webhooks/gitlab',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\GitlabWebhookController::__invoke
 * @see app/Http/Controllers/Api/GitlabWebhookController.php:25
 * @route '/api/webhooks/gitlab'
 */
gitlab.url = (options?: RouteQueryOptions) => {
    return gitlab.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GitlabWebhookController::__invoke
 * @see app/Http/Controllers/Api/GitlabWebhookController.php:25
 * @route '/api/webhooks/gitlab'
 */
gitlab.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: gitlab.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\GitlabWebhookController::__invoke
 * @see app/Http/Controllers/Api/GitlabWebhookController.php:25
 * @route '/api/webhooks/gitlab'
 */
    const gitlabForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: gitlab.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\GitlabWebhookController::__invoke
 * @see app/Http/Controllers/Api/GitlabWebhookController.php:25
 * @route '/api/webhooks/gitlab'
 */
        gitlabForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: gitlab.url(options),
            method: 'post',
        })
    
    gitlab.form = gitlabForm
/**
* @see \App\Http\Controllers\Api\LipilaWebhookController::__invoke
 * @see app/Http/Controllers/Api/LipilaWebhookController.php:25
 * @route '/api/webhooks/lipila'
 */
export const lipila = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: lipila.url(options),
    method: 'post',
})

lipila.definition = {
    methods: ["post"],
    url: '/api/webhooks/lipila',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\LipilaWebhookController::__invoke
 * @see app/Http/Controllers/Api/LipilaWebhookController.php:25
 * @route '/api/webhooks/lipila'
 */
lipila.url = (options?: RouteQueryOptions) => {
    return lipila.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\LipilaWebhookController::__invoke
 * @see app/Http/Controllers/Api/LipilaWebhookController.php:25
 * @route '/api/webhooks/lipila'
 */
lipila.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: lipila.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\LipilaWebhookController::__invoke
 * @see app/Http/Controllers/Api/LipilaWebhookController.php:25
 * @route '/api/webhooks/lipila'
 */
    const lipilaForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: lipila.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\LipilaWebhookController::__invoke
 * @see app/Http/Controllers/Api/LipilaWebhookController.php:25
 * @route '/api/webhooks/lipila'
 */
        lipilaForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: lipila.url(options),
            method: 'post',
        })
    
    lipila.form = lipilaForm
const webhooks = {
    github: Object.assign(github, github),
gitlab: Object.assign(gitlab, gitlab),
lipila: Object.assign(lipila, lipila),
}

export default webhooks