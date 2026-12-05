import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:72
 * @route '/admin/github'
 */
export const update = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/admin/github',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:72
 * @route '/admin/github'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:72
 * @route '/admin/github'
 */
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:72
 * @route '/admin/github'
 */
    const updateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:72
 * @route '/admin/github'
 */
        updateForm.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const github = {
    update: Object.assign(update, update),
}

export default github