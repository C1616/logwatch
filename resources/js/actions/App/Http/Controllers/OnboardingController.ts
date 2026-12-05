import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\OnboardingController::show
 * @see app/Http/Controllers/OnboardingController.php:14
 * @route '/onboarding'
 */
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/onboarding',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\OnboardingController::show
 * @see app/Http/Controllers/OnboardingController.php:14
 * @route '/onboarding'
 */
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OnboardingController::show
 * @see app/Http/Controllers/OnboardingController.php:14
 * @route '/onboarding'
 */
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\OnboardingController::show
 * @see app/Http/Controllers/OnboardingController.php:14
 * @route '/onboarding'
 */
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\OnboardingController::show
 * @see app/Http/Controllers/OnboardingController.php:14
 * @route '/onboarding'
 */
    const showForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\OnboardingController::show
 * @see app/Http/Controllers/OnboardingController.php:14
 * @route '/onboarding'
 */
        showForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\OnboardingController::show
 * @see app/Http/Controllers/OnboardingController.php:14
 * @route '/onboarding'
 */
        showForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\OnboardingController::storePlan
 * @see app/Http/Controllers/OnboardingController.php:25
 * @route '/onboarding/plan'
 */
export const storePlan = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePlan.url(options),
    method: 'post',
})

storePlan.definition = {
    methods: ["post"],
    url: '/onboarding/plan',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\OnboardingController::storePlan
 * @see app/Http/Controllers/OnboardingController.php:25
 * @route '/onboarding/plan'
 */
storePlan.url = (options?: RouteQueryOptions) => {
    return storePlan.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OnboardingController::storePlan
 * @see app/Http/Controllers/OnboardingController.php:25
 * @route '/onboarding/plan'
 */
storePlan.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePlan.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\OnboardingController::storePlan
 * @see app/Http/Controllers/OnboardingController.php:25
 * @route '/onboarding/plan'
 */
    const storePlanForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storePlan.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\OnboardingController::storePlan
 * @see app/Http/Controllers/OnboardingController.php:25
 * @route '/onboarding/plan'
 */
        storePlanForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storePlan.url(options),
            method: 'post',
        })
    
    storePlan.form = storePlanForm
/**
* @see \App\Http\Controllers\OnboardingController::complete
 * @see app/Http/Controllers/OnboardingController.php:42
 * @route '/onboarding/complete'
 */
export const complete = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(options),
    method: 'post',
})

complete.definition = {
    methods: ["post"],
    url: '/onboarding/complete',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\OnboardingController::complete
 * @see app/Http/Controllers/OnboardingController.php:42
 * @route '/onboarding/complete'
 */
complete.url = (options?: RouteQueryOptions) => {
    return complete.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OnboardingController::complete
 * @see app/Http/Controllers/OnboardingController.php:42
 * @route '/onboarding/complete'
 */
complete.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\OnboardingController::complete
 * @see app/Http/Controllers/OnboardingController.php:42
 * @route '/onboarding/complete'
 */
    const completeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: complete.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\OnboardingController::complete
 * @see app/Http/Controllers/OnboardingController.php:42
 * @route '/onboarding/complete'
 */
        completeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: complete.url(options),
            method: 'post',
        })
    
    complete.form = completeForm
/**
* @see \App\Http\Controllers\OnboardingController::connectGithub
 * @see app/Http/Controllers/OnboardingController.php:59
 * @route '/onboarding/github/connect'
 */
export const connectGithub = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: connectGithub.url(options),
    method: 'get',
})

connectGithub.definition = {
    methods: ["get","head"],
    url: '/onboarding/github/connect',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\OnboardingController::connectGithub
 * @see app/Http/Controllers/OnboardingController.php:59
 * @route '/onboarding/github/connect'
 */
connectGithub.url = (options?: RouteQueryOptions) => {
    return connectGithub.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OnboardingController::connectGithub
 * @see app/Http/Controllers/OnboardingController.php:59
 * @route '/onboarding/github/connect'
 */
connectGithub.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: connectGithub.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\OnboardingController::connectGithub
 * @see app/Http/Controllers/OnboardingController.php:59
 * @route '/onboarding/github/connect'
 */
connectGithub.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: connectGithub.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\OnboardingController::connectGithub
 * @see app/Http/Controllers/OnboardingController.php:59
 * @route '/onboarding/github/connect'
 */
    const connectGithubForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: connectGithub.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\OnboardingController::connectGithub
 * @see app/Http/Controllers/OnboardingController.php:59
 * @route '/onboarding/github/connect'
 */
        connectGithubForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: connectGithub.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\OnboardingController::connectGithub
 * @see app/Http/Controllers/OnboardingController.php:59
 * @route '/onboarding/github/connect'
 */
        connectGithubForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: connectGithub.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    connectGithub.form = connectGithubForm
/**
* @see \App\Http\Controllers\OnboardingController::githubCallback
 * @see app/Http/Controllers/OnboardingController.php:73
 * @route '/github/callback'
 */
export const githubCallback = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: githubCallback.url(options),
    method: 'get',
})

githubCallback.definition = {
    methods: ["get","head"],
    url: '/github/callback',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\OnboardingController::githubCallback
 * @see app/Http/Controllers/OnboardingController.php:73
 * @route '/github/callback'
 */
githubCallback.url = (options?: RouteQueryOptions) => {
    return githubCallback.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OnboardingController::githubCallback
 * @see app/Http/Controllers/OnboardingController.php:73
 * @route '/github/callback'
 */
githubCallback.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: githubCallback.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\OnboardingController::githubCallback
 * @see app/Http/Controllers/OnboardingController.php:73
 * @route '/github/callback'
 */
githubCallback.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: githubCallback.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\OnboardingController::githubCallback
 * @see app/Http/Controllers/OnboardingController.php:73
 * @route '/github/callback'
 */
    const githubCallbackForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: githubCallback.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\OnboardingController::githubCallback
 * @see app/Http/Controllers/OnboardingController.php:73
 * @route '/github/callback'
 */
        githubCallbackForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: githubCallback.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\OnboardingController::githubCallback
 * @see app/Http/Controllers/OnboardingController.php:73
 * @route '/github/callback'
 */
        githubCallbackForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: githubCallback.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    githubCallback.form = githubCallbackForm
const OnboardingController = { show, storePlan, complete, connectGithub, githubCallback }

export default OnboardingController