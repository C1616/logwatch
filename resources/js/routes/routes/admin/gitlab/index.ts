import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:93
 * @route '/admin/gitlab'
 */
export const update = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/admin/gitlab',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:93
 * @route '/admin/gitlab'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:93
 * @route '/admin/gitlab'
 */
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:93
 * @route '/admin/gitlab'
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
 * @see app/Http/Controllers/InstanceAdminController.php:93
 * @route '/admin/gitlab'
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
const gitlab = {
    update: Object.assign(update, update),
}

export default gitlab